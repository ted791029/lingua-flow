package linguaflow.lookup.adapter.transcription.kk;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import linguaflow.lookup.domain.TranscriptionLabel;
import linguaflow.shared.domain.MatchKey;

/** 讀產品附上的發音資料與標示檔；換行是 CRLF 或 LF 結果都相同。 */
final class TranscriptionFiles {

    private TranscriptionFiles() {
    }

    /** CMUdict：每列是單字（第二種起帶 {@code (n)}）與念法，{@code #} 之後是註記。依比對鍵合併。 */
    static Map<String, List<String>> pronunciations(String content) {
        Map<String, List<String>> variants = new LinkedHashMap<>();
        content.lines().forEach(line -> {
            int comment = line.indexOf(" #");
            String entry = (comment < 0 ? line : line.substring(0, comment)).strip();
            int space = entry.indexOf(' ');
            if (space < 0 || entry.startsWith(";;;")) {
                return;
            }
            String word = entry.substring(0, space).replaceFirst("\\(\\d+\\)$", "");
            variants.computeIfAbsent(MatchKey.of(word).value(), key -> new ArrayList<>())
                    .add(entry.substring(space + 1).strip());
        });
        return variants;
    }

    /** 標示檔：單字、標示、ARPAbet 念法，以 Tab 分隔，{@code #} 開頭是說明。 */
    static Map<String, Map<TranscriptionLabel, String>> labels(String content) {
        Map<String, Map<TranscriptionLabel, String>> labels = new HashMap<>();
        content.lines().filter(line -> !line.isBlank() && !line.startsWith("#")).forEach(line -> {
            String[] fields = line.split("\t");
            if (fields.length != 3) {
                throw new IllegalStateException("標示檔的這一列不是三欄：" + line);
            }
            labels.computeIfAbsent(MatchKey.of(fields[0]).value(), key -> new EnumMap<>(TranscriptionLabel.class))
                    .put(TranscriptionLabel.valueOf(fields[1].strip().toUpperCase(Locale.ROOT)), fields[2].strip());
        });
        return labels;
    }

    /** 更正清單：單字、ARPAbet 念法，以 Tab 分隔，同一個字可以有好幾列，{@code #} 開頭是說明。 */
    static Map<String, List<String>> corrections(String content) {
        Map<String, List<String>> corrections = new LinkedHashMap<>();
        content.lines().filter(line -> !line.isBlank() && !line.startsWith("#")).forEach(line -> {
            String[] fields = line.split("\t");
            if (fields.length != 2) {
                throw new IllegalStateException("更正清單的這一列不是兩欄：" + line);
            }
            corrections.computeIfAbsent(MatchKey.of(fields[0]).value(), key -> new ArrayList<>())
                    .add(fields[1].strip());
        });
        return corrections;
    }

    /** 內容的識別：換行先統一成 LF，版本控制改變換行時識別不變。 */
    static String digest(String content) {
        try {
            byte[] bytes = content.replace("\r\n", "\n").getBytes(StandardCharsets.UTF_8);
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
