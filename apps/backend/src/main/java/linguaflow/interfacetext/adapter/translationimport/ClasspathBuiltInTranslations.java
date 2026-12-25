package linguaflow.interfacetext.adapter.translationimport;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import linguaflow.interfacetext.application.port.BuiltInTranslations;
import linguaflow.interfacetext.domain.TranslationFile;
import linguaflow.shared.domain.Language;

/** 隨 jar 附上的內建翻譯檔，和前端共用 {@code packages/core/shared/translations/} 的同一份（R-02）。 */
@Component
public class ClasspathBuiltInTranslations implements BuiltInTranslations {

    private static final List<String> LANGUAGES = List.of("zh-Hant", "zh-Hans", "en", "ja", "ko");

    private final TranslationJsonReader reader;
    private final String configuredRelease;

    /**
     * @param configuredRelease 建置 image 時寫下的版本識別；不以 image 執行時沒有設定，改以內建翻譯檔的雜湊代替（R-04）
     */
    ClasspathBuiltInTranslations(TranslationJsonReader reader, @Value("${linguaflow.release:}") String configuredRelease) {
        this.reader = reader;
        this.configuredRelease = configuredRelease;
    }

    @Override
    public List<TranslationFile> files() {
        return LANGUAGES.stream().map(this::file).toList();
    }

    /** 產品附上的繁體中文：全部代號與變動內容的基準。 */
    public TranslationFile traditionalChinese() {
        return file("zh-Hant");
    }

    @Override
    public String release() {
        return configuredRelease.isBlank() ? hashOfFiles() : configuredRelease;
    }

    private TranslationFile file(String tag) {
        try {
            return reader.read(Language.of(tag), new ByteArrayInputStream(bytes(tag)));
        } catch (IOException e) {
            throw new UncheckedIOException("內建翻譯檔 " + tag + " 不正確", e);
        }
    }

    private static String hashOfFiles() {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            LANGUAGES.forEach(tag -> digest.update(bytes(tag)));
            return HexFormat.of().formatHex(digest.digest());
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private static byte[] bytes(String tag) {
        String path = "/shared/translations/" + tag + ".json";
        try (InputStream input = ClasspathBuiltInTranslations.class.getResourceAsStream(path)) {
            if (input == null) {
                throw new IllegalStateException("找不到內建翻譯檔 " + path);
            }
            return input.readAllBytes();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
