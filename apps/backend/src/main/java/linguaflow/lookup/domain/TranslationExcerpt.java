package linguaflow.lookup.domain;

import java.util.Optional;

/** 加入單字庫時將存的翻譯（R-19）：第一項解釋截到第一個半形或全形的逗號或分號之前，去除前後空白；截取後為空時沒有翻譯。 */
public final class TranslationExcerpt {

    private static final String SEPARATORS = ",，;；";

    private TranslationExcerpt() {
    }

    public static Optional<String> of(String definition) {
        if (definition == null) {
            return Optional.empty();
        }
        int end = definition.length();
        for (int i = 0; i < definition.length(); i++) {
            if (SEPARATORS.indexOf(definition.charAt(i)) >= 0) {
                end = i;
                break;
            }
        }
        String excerpt = definition.substring(0, end).strip();
        return excerpt.isEmpty() ? Optional.empty() : Optional.of(excerpt);
    }
}
