package linguaflow.shared.domain;

import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * 語言標籤（BCP 47）。以主語言子標籤歸類（{@code en-US}、{@code en-GB} 為 {@code en}，{@code zh-Hant} 為 {@code zh}，R-04），
 * 母語另外保留完整標籤供翻譯使用。
 */
public record Language(String tag) {

    private static final Pattern FORMAT = Pattern.compile("^[A-Za-z]{2,3}(-[A-Za-z0-9_-]+)?$");

    /**
     * 同一種語言的其他代碼：YouTube 的希伯來文字幕用舊代碼 iw，印尼文的舊代碼是 in，
     * 挪威文可能分成書面挪威文 nb 與新挪威文 nn。與前端 core 的 Language 相同。
     */
    private static final Map<String, String> SAME_LANGUAGE =
            Map.of("iw", "he", "in", "id", "nb", "no", "nn", "no");

    private static final Set<String> RIGHT_TO_LEFT =
            Set.of("ar", "he", "fa", "ur", "yi", "ps", "sd", "ug", "dv", "ckb");

    public Language {
        Objects.requireNonNull(tag, "tag");
        if (!FORMAT.matcher(tag).matches()) {
            throw new IllegalArgumentException("不是合格的語言標籤：" + tag);
        }
    }

    public static Language of(String tag) {
        return new Language(tag);
    }

    /** 主語言子標籤，小寫；同一種語言的其他代碼歸為同一個（{@code iw} 為 {@code he}）。 */
    public String primary() {
        int separator = tag.indexOf('-');
        String primary = separator < 0 ? tag : tag.substring(0, separator);
        String code = primary.toLowerCase(Locale.ROOT);
        return SAME_LANGUAGE.getOrDefault(code, code);
    }

    /** 由右往左書寫的語言，介面還不支援這種排列（20261225-153802/R-04）。 */
    public boolean isRightToLeft() {
        return RIGHT_TO_LEFT.contains(primary());
    }

    /** 是不是網站的母語選單中的語言，以完整標籤比對。 */
    public boolean isNativeSelectable() {
        return NativeLanguages.TAGS.contains(tag);
    }

    /** 地區或文字不同的同一語言視為同一種。 */
    public boolean isSameAs(Language other) {
        return primary().equals(other.primary());
    }
}
