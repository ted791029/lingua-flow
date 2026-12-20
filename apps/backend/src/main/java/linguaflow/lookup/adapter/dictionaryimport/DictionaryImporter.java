package linguaflow.lookup.adapter.dictionaryimport;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import linguaflow.shared.domain.MatchKey;

/**
 * 把辭典檔匯入資料庫（R-05）：在同一個交易中刪除該語言的 {@code dictionary_entries}、{@code dictionary_inflections}
 * 再批次寫入；失敗時整批回滾，保留匯入前的辭典。
 */
@Component
public class DictionaryImporter {

    private static final Logger log = LoggerFactory.getLogger(DictionaryImporter.class);
    private static final int BATCH_SIZE = 1000;

    private final JdbcTemplate jdbc;
    private final TransactionTemplate transaction;
    private final String schema;

    public DictionaryImporter(
            JdbcTemplate jdbc,
            PlatformTransactionManager transactionManager,
            @Value("${spring.flyway.placeholders.dict_schema}") String schema) {
        this.jdbc = jdbc;
        this.transaction = new TransactionTemplate(transactionManager);
        this.schema = schema;
    }

    /** @throws IllegalArgumentException 找不到辭典檔 */
    public void importFrom(String language, DictionaryReader reader, Path source) throws IOException {
        String lang = language.strip().toLowerCase(Locale.ROOT);
        if (!Files.isRegularFile(source)) {
            throw new IllegalArgumentException("找不到辭典檔：" + source);
        }
        Batches batches = new Batches(lang);
        transaction.executeWithoutResult(status -> {
            jdbc.update("DELETE FROM " + schema + ".dictionary_entries WHERE language = ?", lang);
            jdbc.update("DELETE FROM " + schema + ".dictionary_inflections WHERE language = ?", lang);
            try {
                reader.read(source, batches);
            } catch (IOException e) {
                throw new UncheckedIOException(e);
            }
            batches.finish();
        });
        log.info("辭典匯入完成：語言 {}，解釋 {} 項，詞形變化 {} 個，轉址 {} 個",
                lang, batches.entryCount, batches.inflectionCount, batches.redirectCount);
    }

    /** 依辭典順序收集要寫入的列，每 {@value #BATCH_SIZE} 列批次寫入一次；轉址在所有詞條寫入後才複製目標的解釋。 */
    private final class Batches implements DictionarySink {

        private final String language;
        private final List<Object[]> entries = new ArrayList<>();
        private final List<Object[]> inflections = new ArrayList<>();
        private final List<String[]> redirects = new ArrayList<>();
        private final Set<String> writtenKeys = new HashSet<>();
        private long entryCount;
        private long inflectionCount;
        private long redirectCount;

        Batches(String language) {
            this.language = language;
        }

        @Override
        public void entry(String headword, String phonetic, String reading, String partOfSpeech, String definition) {
            if (definition == null || definition.isBlank()) {
                return;
            }
            String key = MatchKey.of(headword).value();
            writtenKeys.add(key);
            entries.add(new Object[] {language, key, headword, phonetic, reading, partOfSpeech, definition});
            entryCount++;
            if (entries.size() >= BATCH_SIZE) {
                flushEntries();
            }
        }

        @Override
        public void inflection(String inflected, String lemma) {
            inflections.add(new Object[] {language, MatchKey.of(inflected).value(), lemma});
            inflectionCount++;
            if (inflections.size() >= BATCH_SIZE) {
                flushInflections();
            }
        }

        @Override
        public void redirect(String headword, String target) {
            redirects.add(new String[] {headword, target});
        }

        void finish() {
            flushEntries();
            flushInflections();
            for (String[] redirect : redirects) {
                String headword = redirect[0];
                String key = MatchKey.of(headword).value();
                String targetKey = MatchKey.of(redirect[1]).value();
                // 只處理本身沒有解釋、而轉址目標是這個語言已寫入的詞條；其他語言的轉址頁略過
                if (writtenKeys.contains(key) || !writtenKeys.contains(targetKey)) {
                    continue;
                }
                jdbc.update(
                        "INSERT INTO " + schema + ".dictionary_entries"
                                + " (language, match_key, headword, phonetic, reading, part_of_speech, definition)"
                                + " SELECT language, ?, ?, phonetic, reading, part_of_speech, definition FROM "
                                + schema + ".dictionary_entries WHERE language = ? AND match_key = ? ORDER BY id",
                        key, headword, language, targetKey);
                writtenKeys.add(key);
                redirectCount++;
            }
        }

        private void flushEntries() {
            if (entries.isEmpty()) {
                return;
            }
            jdbc.batchUpdate("INSERT INTO " + schema + ".dictionary_entries"
                    + " (language, match_key, headword, phonetic, reading, part_of_speech, definition)"
                    + " VALUES (?, ?, ?, ?, ?, ?, ?)", entries);
            entries.clear();
        }

        private void flushInflections() {
            if (inflections.isEmpty()) {
                return;
            }
            jdbc.batchUpdate("INSERT IGNORE INTO " + schema + ".dictionary_inflections"
                    + " (language, match_key, lemma) VALUES (?, ?, ?)", inflections);
            inflections.clear();
        }
    }
}
