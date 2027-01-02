package linguaflow.lookup.adapter.transcription.kk;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;
import java.util.function.IntPredicate;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import linguaflow.lookup.domain.Transcription;
import linguaflow.lookup.domain.TranscriptionKind;
import linguaflow.lookup.domain.TranscriptionLabel;
import linguaflow.lookup.domain.TranscriptionReading;
import linguaflow.lookup.domain.TranscriptionSource;
import linguaflow.shared.domain.Language;
import linguaflow.shared.domain.MatchKey;

/** 英文的 KK 音標：由隨附的發音資料與標示檔轉換後寫入資料庫，查詢只讀資料庫（20261230-233556/R-01、R-02）。 */
@Component
class KkTranscriptionSource implements TranscriptionSource {

    private static final Logger log = LoggerFactory.getLogger(KkTranscriptionSource.class);

    private static final Language ENGLISH = Language.of("en");
    private static final String PRONUNCIATIONS = "transcription/cmudict.dict";
    private static final String LABELS = "transcription/heteronyms.txt";
    private static final String CORRECTIONS = "transcription/corrections.txt";
    /** R-02 所稱的標點；彎的單引號在查詢前已換成直的撇號。 */
    private static final String PUNCTUATION = ".,;:!?…'\"“”«»()[]{}-‐–—―♪♫";
    private static final Pattern HYPHEN = Pattern.compile("[-‐]");
    private static final Pattern LETTER_PLURAL = Pattern.compile("\\p{L}\\.s");
    /** 改了轉換或挑選念法的規則時加一，已寫入的標音才會重寫。 */
    private static final String RULES_VERSION = "kk-2";
    private static final int BATCH_SIZE = 1000;

    private final JdbcTemplate jdbc;
    private final TransactionTemplate transaction;
    private final String table;
    private final String releaseTable;

    KkTranscriptionSource(JdbcTemplate jdbc, PlatformTransactionManager transactionManager,
            @Value("${spring.flyway.placeholders.dict_schema}") String schema) {
        this.jdbc = jdbc;
        this.transaction = new TransactionTemplate(transactionManager);
        this.table = schema + ".transcriptions";
        this.releaseTable = schema + ".transcription_releases";
    }

    @Override
    public Language language() {
        return ENGLISH;
    }

    /** 一個字回覆全部念法；片語每個字取第一種念法，任何一個字查不到就沒有標音。 */
    @Override
    public Optional<Transcription> find(String text) {
        return find(text, this::readingsOf);
    }

    /** 查詢步驟本身（R-02），單字的念法由 {@code readingsOf} 提供。 */
    static Optional<Transcription> find(String text,
            Function<String, List<TranscriptionReading>> readingsOf) {
        List<List<TranscriptionReading>> parts = new ArrayList<>();
        String straight = text.replace('‘', '\'').replace('’', '\'').toLowerCase(Locale.ROOT);
        for (String token : straight.split("[\\s\\u00A0]+")) {
            if (isPunctuationOnly(token)) {
                continue;
            }
            List<TranscriptionReading> readings = lookUpWritings(token, readingsOf);
            if (!readings.isEmpty()) {
                parts.add(readings);
            } else if (!appendHyphenated(token, parts, readingsOf)) {
                return Optional.empty();
            }
        }
        if (parts.isEmpty()) {
            return Optional.empty();
        }
        List<TranscriptionReading> result = parts.size() == 1 ? parts.get(0)
                : List.of(new TranscriptionReading(
                        parts.stream().map(part -> part.get(0).getText()).collect(Collectors.joining(" ")), null));
        return Optional.of(new Transcription(TranscriptionKind.KK, result));
    }

    /** 一段的四種寫法依序查，第一個查到的就採用。 */
    private static List<TranscriptionReading> lookUpWritings(String token,
            Function<String, List<TranscriptionReading>> readingsOf) {
        Set<String> writings = new LinkedHashSet<>(
                List.of(token, strip(token, ".'"), strip(token, "'"), strip(token, "")));
        for (String writing : writings) {
            if (writing.isEmpty()) {
                continue;
            }
            List<TranscriptionReading> readings = lookUpWriting(writing, readingsOf);
            if (!readings.isEmpty()) {
                return readings;
            }
        }
        return List.of();
    }

    /** 中間有句點的先試補上結尾句點，{@code in} 結尾的先試補上撇號，最後查寫法本身。 */
    private static List<TranscriptionReading> lookUpWriting(String writing,
            Function<String, List<TranscriptionReading>> readingsOf) {
        List<TranscriptionReading> readings = List.of();
        int period = writing.indexOf('.', 1);
        if (period > 0 && period < writing.length() - 1 && Character.isLetter(writing.charAt(writing.length() - 1))) {
            readings = readingsOf.apply(writing + ".");
        }
        if (readings.isEmpty() && writing.endsWith("in")) {
            readings = readingsOf.apply(writing + "'");
        }
        // 單一字母加 .s 在發音資料中是字母的複數，不是這個縮寫
        if (readings.isEmpty() && !LETTER_PLURAL.matcher(writing).matches()) {
            readings = readingsOf.apply(writing);
        }
        return readings;
    }

    /** 含連字號的字整個查不到時拆開逐段查；任何一段查不到時回傳 false。 */
    private static boolean appendHyphenated(String token, List<List<TranscriptionReading>> parts,
            Function<String, List<TranscriptionReading>> readingsOf) {
        String word = strip(token, "");
        if (!HYPHEN.matcher(word).find()) {
            return false;
        }
        for (String piece : HYPHEN.split(word)) {
            if (isPunctuationOnly(piece)) {
                continue;
            }
            List<TranscriptionReading> readings = lookUpWritings(piece, readingsOf);
            if (readings.isEmpty()) {
                return false;
            }
            parts.add(readings);
        }
        return true;
    }

    private static boolean isPunctuationOnly(String token) {
        return token.chars().allMatch(character -> PUNCTUATION.indexOf(character) >= 0);
    }

    /** 去掉頭尾的標點，{@code kept} 裡的標點保留。其他符號不是標點，一律保留。 */
    private static String strip(String token, String kept) {
        IntPredicate removable = character -> PUNCTUATION.indexOf(character) >= 0 && kept.indexOf(character) < 0;
        int start = 0;
        int end = token.length();
        while (start < end && removable.test(token.charAt(start))) {
            start++;
        }
        while (end > start && removable.test(token.charAt(end - 1))) {
            end--;
        }
        return token.substring(start, end);
    }

    private List<TranscriptionReading> readingsOf(String word) {
        return jdbc.query(
                "SELECT reading, label FROM " + table + " WHERE language = ? AND match_key = ? ORDER BY position",
                (rows, index) -> {
                    String label = rows.getString("label");
                    return new TranscriptionReading(rows.getString("reading"),
                            label == null ? null : TranscriptionLabel.valueOf(label.toUpperCase(Locale.ROOT)));
                },
                ENGLISH.primary(), MatchKey.of(word).value());
    }

    /**
     * 附上的資料與已寫入的不同時整批換掉，全部在同一個交易：先占住識別再比對，失敗時標音與識別都維持原內容。
     */
    public void updateIfChanged() {
        String pronunciations = read(PRONUNCIATIONS);
        String labels = read(LABELS);
        String corrections = read(CORRECTIONS);
        String release = RULES_VERSION + ":" + TranscriptionFiles.digest(pronunciations) + ":"
                + TranscriptionFiles.digest(labels) + ":" + TranscriptionFiles.digest(corrections);
        long started = System.nanoTime();
        Integer written = transaction.execute(status -> {
            String imported = claimRelease();
            return release.equals(imported) ? null : replace(entries(pronunciations, labels, corrections), release);
        });
        if (written != null) {
            log.info("英文標音已寫入 {} 列，花了 {} 毫秒", written, (System.nanoTime() - started) / 1_000_000);
        }
    }

    /** 鎖住這種語言的識別並回傳它；從未寫入時先新增一筆空的，另一個服務因此要等這個交易結束。 */
    private String claimRelease() {
        jdbc.update("INSERT INTO " + releaseTable + " (language, imported_release) VALUES (?, '')"
                + " ON DUPLICATE KEY UPDATE language = language", ENGLISH.primary());
        return jdbc.queryForObject(
                "SELECT imported_release FROM " + releaseTable + " WHERE language = ? FOR UPDATE", String.class,
                ENGLISH.primary());
    }

    private int replace(Map<String, List<TranscriptionReading>> entries, String release) {
        jdbc.update("DELETE FROM " + table + " WHERE language = ?", ENGLISH.primary());
        List<Object[]> batch = new ArrayList<>(BATCH_SIZE);
        int written = 0;
        for (var word : entries.entrySet()) {
            List<TranscriptionReading> readings = word.getValue();
            for (int i = 0; i < readings.size(); i++) {
                batch.add(new Object[] {ENGLISH.primary(), word.getKey(), i + 1, readings.get(i).getText(),
                        readings.get(i).getLabel().map(label -> label.name().toLowerCase(Locale.ROOT)).orElse(null)});
                written++;
                if (batch.size() == BATCH_SIZE) {
                    insert(batch);
                }
            }
        }
        insert(batch);
        jdbc.update("UPDATE " + releaseTable + " SET imported_release = ? WHERE language = ?", release,
                ENGLISH.primary());
        return written;
    }

    /**
     * 三個資料檔併成比對鍵與念法的對照。更正清單列出的字只採用清單的念法，不在來源檔的字也收錄。
     *
     * @throws IllegalStateException 同一個字同時列在標示檔與更正清單
     */
    static Map<String, List<TranscriptionReading>> entries(String pronunciations, String labels,
            String corrections) {
        Map<String, Map<TranscriptionLabel, String>> labelled = TranscriptionFiles.labels(labels);
        Map<String, List<String>> corrected = TranscriptionFiles.corrections(corrections);
        List<String> both = corrected.keySet().stream().filter(labelled::containsKey).toList();
        if (!both.isEmpty()) {
            throw new IllegalStateException("單字不能同時列在標示檔與更正清單：" + both);
        }
        Map<String, List<TranscriptionReading>> entries = new LinkedHashMap<>();
        TranscriptionFiles.pronunciations(pronunciations).forEach((word, variants) -> entries.put(word,
                KkReadings.of(variants, labelled.getOrDefault(word, Map.of()), ArpabetToKk::convert)));
        corrected.forEach((word, variants) -> entries.put(word,
                KkReadings.corrected(variants, ArpabetToKk::convert)));
        return entries;
    }

    private void insert(List<Object[]> batch) {
        if (!batch.isEmpty()) {
            jdbc.batchUpdate("INSERT INTO " + table
                    + " (language, match_key, position, reading, label) VALUES (?, ?, ?, ?, ?)", batch);
            batch.clear();
        }
    }

    private static String read(String resource) {
        try (InputStream input = new ClassPathResource(resource).getInputStream()) {
            return new String(input.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException("讀不到標音資料：" + resource, e);
        }
    }
}
