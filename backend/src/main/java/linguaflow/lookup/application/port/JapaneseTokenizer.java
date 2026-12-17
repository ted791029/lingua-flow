package linguaflow.lookup.application.port;

import java.util.Optional;

/** 日文分詞：取得文字中第一個自立語的原形。 */
public interface JapaneseTokenizer {

    Optional<String> baseFormOfFirstContentWord(String text);

    /** 依字面推得的平假名讀音；任何一個詞取不到讀音時為空。 */
    Optional<String> literalReading(String text);
}
