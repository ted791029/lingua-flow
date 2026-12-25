package linguaflow.interfacetext.domain;

import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

import linguaflow.shared.domain.Language;

/** 一種語言的翻譯檔：讀進來的文字還沒有檢查。 */
public final class TranslationFile {

    private final Language language;
    private final List<InterfaceText> texts;
    private final Optional<String> formatProblem;

    public TranslationFile(Language language, Collection<InterfaceText> texts) {
        this(language, texts, Optional.empty());
    }

    private TranslationFile(Language language, Collection<InterfaceText> texts, Optional<String> formatProblem) {
        this.language = Objects.requireNonNull(language, "language");
        this.texts = List.copyOf(texts);
        this.formatProblem = formatProblem;
    }

    /** 格式錯誤、讀不出文字的翻譯檔；{@code problem} 說明錯誤與它的位置。 */
    public static TranslationFile malformed(Language language, String problem) {
        return new TranslationFile(language, List.of(), Optional.of(problem));
    }

    public Language getLanguage() {
        return language;
    }

    /**
     * 不能匯入的每個原因與位置；可以匯入時是空的。語言不能匯入或格式錯誤時不檢查內容；產品沒有使用的代號不保存，所以不檢查。
     */
    public List<String> problems(InterfaceTranslation original) {
        if (language.isRightToLeft()) {
            return List.of("還不支援由右往左書寫的語言");
        }
        if (!language.isNativeSelectable()) {
            return List.of("不是母語可選的語言");
        }
        if (formatProblem.isPresent()) {
            return List.of(formatProblem.get());
        }
        List<String> problems = new ArrayList<>();
        for (InterfaceText text : translated()) {
            original.textOf(text.getCode()).ifPresent(source -> {
                if (!text.hasSamePlaceholdersAs(source)) {
                    problems.add(text.getCode() + "：" + text.placeholderProblem(source));
                }
            });
        }
        return problems;
    }

    /** 原文有、翻譯檔沒有或空白的代號。 */
    public List<String> missingCodes(InterfaceTranslation original) {
        Set<String> missing = new LinkedHashSet<>(original.codes());
        translated().forEach(text -> missing.remove(text.getCode()));
        return List.copyOf(missing);
    }

    /** 翻譯檔有、產品沒有使用的代號。 */
    public List<String> unusedCodes(InterfaceTranslation original) {
        return texts.stream().map(InterfaceText::getCode).filter(code -> original.textOf(code).isEmpty()).toList();
    }

    /** 翻譯檔中有內容的全部文字；用來把產品附上的繁體中文當作基準。 */
    public InterfaceTranslation translation() {
        formatProblem.ifPresent(problem -> {
            throw new IllegalStateException(language.tag() + " 的翻譯檔格式錯誤：" + problem);
        });
        return new InterfaceTranslation(language, translated());
    }

    /** 要保存的翻譯：不含空白與產品沒有使用的文字。 */
    InterfaceTranslation translation(InterfaceTranslation original) {
        return new InterfaceTranslation(language,
                translated().stream().filter(text -> original.textOf(text.getCode()).isPresent()).toList());
    }

    /** 有內容的文字；空白視為沒有翻譯。 */
    private List<InterfaceText> translated() {
        return texts.stream().filter(text -> !text.getContent().isBlank()).toList();
    }
}
