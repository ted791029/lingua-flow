package linguaflow.lookup.adapter.dictionaryimport;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.ExitCodeGenerator;
import org.springframework.boot.SpringApplication;
import org.springframework.context.ApplicationContext;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import linguaflow.shared.domain.MatchKey;

/**
 * 辭典匯入的一次性命令（R-05）：以 {@code --import-dictionary=<語言>} 與 {@code --source=<檔案>} 啟動，
 * 在同一個交易中刪除該語言的 {@code dictionary_entries}、{@code dictionary_inflections} 再批次寫入，完成後結束程式；
 * 失敗時整批回滾，保留匯入前的辭典。
 */
@Component
public class DictionaryImportCommand implements ApplicationRunner {

    public static final String LANGUAGE_OPTION = "import-dictionary";
    public static final String SOURCE_OPTION = "source";

    private static final Logger log = LoggerFactory.getLogger(DictionaryImportCommand.class);
    private static final int BATCH_SIZE = 1000;
    private static final Map<String, DictionaryReader> READERS = Map.of(
            "en", new EcdictReader(),
            "ja", new WiktionaryReader());

    private final JdbcTemplate jdbc;
    private final TransactionTemplate transaction;
    private final ApplicationContext context;
    private final String schema;

    public DictionaryImportCommand(
            JdbcTemplate jdbc,
            PlatformTransactionManager transactionManager,
            ApplicationContext context,
            @Value("${spring.flyway.placeholders.dict_schema}") String schema) {
        this.jdbc = jdbc;
        this.transaction = new TransactionTemplate(transactionManager);
        this.context = context;
        this.schema = schema;
    }

    @Override
    public void run(ApplicationArguments args) throws Exception {
        if (!args.containsOption(LANGUAGE_OPTION)) {
            return;
        }
        int exitCode = 0;
        try {
            importDictionary(single(args, LANGUAGE_OPTION), Path.of(single(args, SOURCE_OPTION)));
        } catch (RuntimeException | java.io.IOException e) {
            log.error("辭典匯入失敗，保留匯入前的辭典", e);
            exitCode = 1;
        }
        int code = exitCode;
        System.exit(SpringApplication.exit(context, (ExitCodeGenerator) () -> code));
    }

    void importDictionary(String language, Path source) throws java.io.IOException {
        String lang = language.strip().toLowerCase(Locale.ROOT);
        DictionaryReader reader = READERS.get(lang);
        if (reader == null) {
            throw new IllegalArgumentException("不支援的辭典語言：" + language + "（可用 en、ja）");
        }
        if (!Files.isRegularFile(source)) {
            throw new IllegalArgumentException("找不到辭典檔：" + source);
        }
        Batches batches = new Batches(lang);
        transaction.executeWithoutResult(status -> {
            jdbc.update("DELETE FROM " + schema + ".dictionary_entries WHERE language = ?", lang);
            jdbc.update("DELETE FROM " + schema + ".dictionary_inflections WHERE language = ?", lang);
            try {
                reader.read(source, batches);
            } catch (java.io.IOException e) {
                throw new java.io.UncheckedIOException(e);
            }
            batches.finish();
        });
        log.info("辭典匯入完成：語言 {}，解釋 {} 項，詞形變化 {} 個，轉址 {} 個",
                lang, batches.entryCount, batches.inflectionCount, batches.redirectCount);
    }

    private static String single(ApplicationArguments args, String option) {
        List<String> values = args.getOptionValues(option);
        if (values == null || values.size() != 1 || values.get(0).isBlank()) {
            throw new IllegalArgumentException("缺少參數 --" + option + "=<值>");
        }
        return values.get(0);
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
