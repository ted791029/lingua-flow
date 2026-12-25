package linguaflow.backend.drivers.shared;

import static java.util.Map.entry;

import java.util.Map;

/** 業務語言名稱對應請求帶的語言標籤。來源：specs/truth/features/backend/dsl.md 的參數對照 {語言}。 */
public final class LanguageTags {

    private static final Map<String, String> TAGS = Map.ofEntries(
            entry("英文", "en"), entry("日文", "ja"), entry("法文", "fr"), entry("韓文", "ko"), entry("中文", "zh"),
            entry("繁體中文", "zh-Hant"), entry("簡體中文", "zh-Hans"),
            entry("英文（美國）", "en-US"), entry("英文（英國）", "en-GB"),
            entry("阿拉伯文", "ar"), entry("希伯來文", "he"), entry("馬來文", "ms"));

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
