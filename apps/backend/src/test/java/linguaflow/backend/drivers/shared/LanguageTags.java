package linguaflow.backend.drivers.shared;

import java.util.Map;

/** 業務語言名稱對應請求帶的語言標籤。來源：specs/truth/features/backend/dsl.md 的參數對照 {語言}。 */
public final class LanguageTags {

    private static final Map<String, String> TAGS = Map.of(
            "英文", "en", "日文", "ja", "法文", "fr", "韓文", "ko", "中文", "zh",
            "繁體中文", "zh-Hant", "簡體中文", "zh-Hans", "英文（美國）", "en-US", "英文（英國）", "en-GB");

    private LanguageTags() {
    }

    public static String of(String 語言) {
        String tag = TAGS.get(語言);
        if (tag == null) {
            throw new IllegalArgumentException("參數對照 {語言} 沒有：" + 語言);
        }
        return tag;
    }
}
