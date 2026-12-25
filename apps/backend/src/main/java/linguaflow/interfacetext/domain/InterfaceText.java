package linguaflow.interfacetext.domain;

import java.util.Objects;
import java.util.Optional;

import linguaflow.shared.domain.Language;

/** 網站或插件顯示的一段文字：代號、內容與這段文字實際的語言。 */
public final class InterfaceText {

    private final Language language;
    private final String code;
    private final String content;
    private final MessageInspector inspector;

    public InterfaceText(Language language, String code, String content, MessageInspector inspector) {
        this.language = Objects.requireNonNull(language, "language");
        this.code = Objects.requireNonNull(code, "code");
        this.content = Objects.requireNonNull(content, "content");
        this.inspector = Objects.requireNonNull(inspector, "inspector");
    }

    public String getCode() {
        return code;
    }

    /** 這段文字實際的語言；補上的文字和介面語言不同。 */
    public Language getLanguage() {
        return language;
    }

    public String getContent() {
        return content;
    }

    /** 變動內容；文字格式不正確時為空。 */
    Optional<Placeholders> placeholders() {
        return inspector.placeholdersOf(content);
    }

    /** 變動內容的名稱與種類是否和原文相同。 */
    public boolean hasSamePlaceholdersAs(InterfaceText original) {
        Optional<Placeholders> mine = placeholders();
        Optional<Placeholders> theirs = original.placeholders();
        return mine.isPresent() && theirs.isPresent() && mine.get().matches(theirs.get());
    }

    /** 和原文的變動內容哪裡不同；只在 {@link #hasSamePlaceholdersAs} 為 false 時有意義。 */
    String placeholderProblem(InterfaceText original) {
        return placeholders().map(mine -> mine.differenceFrom(original.placeholders().orElseThrow()))
                .orElse("文字格式不正確，檢查大括號與單複數的寫法");
    }
}
