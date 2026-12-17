package linguaflow.shared.domain;

import java.util.Locale;
import java.util.Objects;
import java.util.regex.Pattern;

/**
 * 語言標籤（BCP 47）。以主語言子標籤歸類（{@code en-US}、{@code en-GB} 為 {@code en}，{@code zh-Hant} 為 {@code zh}，R-04），
 * 母語另外保留完整標籤供翻譯使用。
 */
public record LanguageCode(String tag) {

    private static final Pattern FORMAT = Pattern.compile("^[A-Za-z]{2,3}(-[A-Za-z0-9_-]+)?$");

    public LanguageCode {
        Objects.requireNonNull(tag, "tag");
        if (!FORMAT.matcher(tag).matches()) {
            throw new IllegalArgumentException("不是合格的語言標籤：" + tag);
        }
    }

    public static LanguageCode of(String tag) {
        return new LanguageCode(tag);
    }

    /** 主語言子標籤，小寫。 */
    public String primary() {
        int separator = tag.indexOf('-');
        String primary = separator < 0 ? tag : tag.substring(0, separator);
        return primary.toLowerCase(Locale.ROOT);
    }

    /** 地區或文字不同的同一語言視為同一種。 */
    public boolean isSameAs(LanguageCode other) {
        return primary().equals(other.primary());
    }
}
