package linguaflow.lookup.adapter.dictionaryimport;

import com.github.houbb.opencc4j.util.ZhTwConverterUtil;

/** 解釋在匯入時轉成臺灣繁體（R-05）。 */
final class TraditionalChinese {

    private TraditionalChinese() {
    }

    static String of(String text) {
        return ZhTwConverterUtil.toTraditional(text);
    }
}
