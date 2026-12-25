package linguaflow.shared.domain;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.Set;
import java.util.regex.MatchResult;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/** 母語可選的語言，和前端共用 {@code packages/core/shared/native-languages.json} 的同一份（R-02）。 */
final class NativeLanguages {

    static final Set<String> TAGS = load();

    private static final String FILE = "/shared/native-languages.json";

    private NativeLanguages() {
    }

    /** 檔案是只有語言標籤的陣列，直接取出每個字串；domain 不依賴 JSON 函式庫。 */
    private static Set<String> load() {
        try (InputStream input = NativeLanguages.class.getResourceAsStream(FILE)) {
            if (input == null) {
                throw new IllegalStateException("找不到母語清單 " + FILE);
            }
            String content = new String(input.readAllBytes(), StandardCharsets.UTF_8);
            return Pattern.compile("\"([^\"]+)\"").matcher(content).results().map((MatchResult match) -> match.group(1))
                    .collect(Collectors.toUnmodifiableSet());
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
