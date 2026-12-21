package linguaflow.shared.domain;

import java.text.Normalizer;
import java.util.Locale;
import java.util.Objects;
import java.util.regex.Pattern;

/**
 * 單字的比對鍵（R-04）：Unicode NFC 正規化、以 {@link Locale#ROOT} 轉小寫、連續空白合併為一個空白。
 * 同一語言、比對鍵相同的文字視為同一個詞；辭典的比對鍵使用同一個規則。
 */
public record MatchKey(String value) {

    private static final Pattern WHITESPACE = Pattern.compile("\\s+");

    public MatchKey {
        Objects.requireNonNull(value, "value");
    }

    public static MatchKey of(String text) {
        String normalized = Normalizer.normalize(text, Normalizer.Form.NFC).toLowerCase(Locale.ROOT);
        return new MatchKey(WHITESPACE.matcher(normalized).replaceAll(" ").strip());
    }
}
