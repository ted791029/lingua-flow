package linguaflow.interfacetext.domain;

import java.util.Optional;

/** 讀出一段文字（ICU MessageFormat）的變動內容；領域不認得解析文字格式的工具。 */
public interface MessageInspector {

    /** 這段文字的變動內容；文字格式不正確時為空。 */
    Optional<Placeholders> placeholdersOf(String content);
}
