package linguaflow.interfacetext.domain;

import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

import linguaflow.shared.domain.Language;

/** 一種語言的介面翻譯，每個代號最多一段文字；沒有翻譯的代號不在其中。 */
public final class InterfaceTranslation {

    private final Language language;
    private final Map<String, InterfaceText> texts = new LinkedHashMap<>();

    public InterfaceTranslation(Language language, Collection<InterfaceText> texts) {
        this.language = Objects.requireNonNull(language, "language");
        for (InterfaceText text : texts) {
            if (!text.getLanguage().equals(language)) {
                throw new IllegalArgumentException("文字 " + text.getCode() + " 不是 " + language.tag() + " 的翻譯");
            }
            if (this.texts.put(text.getCode(), text) != null) {
                throw new IllegalArgumentException(language.tag() + " 的翻譯有重複的代號 " + text.getCode());
            }
        }
    }

    public Language getLanguage() {
        return language;
    }

    /** 這個代號的文字；沒有翻譯時為空。 */
    public Optional<InterfaceText> textOf(String code) {
        return Optional.ofNullable(texts.get(code));
    }

    /** 有翻譯的代號。 */
    public Set<String> codes() {
        return new LinkedHashSet<>(texts.keySet());
    }

    public List<InterfaceText> texts() {
        return List.copyOf(texts.values());
    }

    public boolean isEmpty() {
        return texts.isEmpty();
    }

    /** 只留下 {@code codes} 以外的文字。 */
    InterfaceTranslation without(Set<String> codes) {
        return new InterfaceTranslation(language,
                texts.values().stream().filter(text -> !codes.contains(text.getCode())).toList());
    }
}
