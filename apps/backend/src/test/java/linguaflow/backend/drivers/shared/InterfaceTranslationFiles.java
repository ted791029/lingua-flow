package linguaflow.backend.drivers.shared;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

/** 讀取翻譯檔：產品附上的 5 種內建翻譯檔與匯入測試用的翻譯檔（20261225-153802/R-07），內容是代號對文字。 */
public final class InterfaceTranslationFiles {

    public static final List<String> BUILT_IN_LANGUAGES = List.of("zh-Hant", "zh-Hans", "en", "ja", "ko");

    private static final Path BUILT_IN = Path.of("../../packages/core/shared/translations");
    private static final ObjectMapper JSON = new ObjectMapper();

    private InterfaceTranslationFiles() {
    }

    public static Map<String, String> builtIn(String languageTag) {
        return read(BUILT_IN.resolve(languageTag + ".json"));
    }

    public static Map<String, String> read(Path file) {
        try {
            return JSON.readValue(Files.readAllBytes(file), new TypeReference<LinkedHashMap<String, String>>() {
            });
        } catch (IOException e) {
            throw new IllegalStateException("無法讀取翻譯檔 " + file.toAbsolutePath(), e);
        }
    }
}
