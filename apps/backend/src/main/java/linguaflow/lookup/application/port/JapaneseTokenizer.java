package linguaflow.lookup.application.port;

import java.util.List;
import java.util.Optional;

/** 日文分詞：取得文字中第一個自立語的原形。 */
public interface JapaneseTokenizer {

    Optional<String> baseFormOfFirstContentWord(String text);

    /** 依字面推得的平假名讀音；任何一個詞取不到讀音時為空。 */
    Optional<String> readingOf(String text);

    /** 依序切出文字中的詞（表面形）。 */
    List<String> tokenize(String text);
}
