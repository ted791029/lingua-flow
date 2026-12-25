package linguaflow.interfacetext.domain;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

import linguaflow.shared.domain.Language;
import linguaflow.shared.domain.LanguagePreference;

/**
 * 保存所有語言的介面翻譯，並由母語決定介面語言與補字。繁體中文是產品使用的全部代號與變動內容的基準。
 */
public final class InterfaceTranslationBook {

    private static final Language TRADITIONAL_CHINESE = Language.of("zh-Hant");
    private static final Language ENGLISH = Language.of("en");

    private final InterfaceTranslationRepository repository;
    private final InterfaceTranslation original;

    /**
     * @param original 產品附上的繁體中文
     */
    public InterfaceTranslationBook(InterfaceTranslationRepository repository, InterfaceTranslation original) {
        this.repository = Objects.requireNonNull(repository, "repository");
        this.original = Objects.requireNonNull(original, "original");
    }

    /** 尚未設定母語時是繁體中文；母語有介面翻譯時是母語，沒有時是英文。 */
    public Language interfaceLanguage(LanguagePreference preference) {
        return preference.getNativeLanguage()
                .map(language -> repository.find(language).isEmpty() ? ENGLISH : language)
                .orElse(TRADITIONAL_CHINESE);
    }

    /** 決定介面語言後，逐段依介面語言、英文、繁體中文的順序取第一個有的文字。 */
    public InterfaceTexts textsFor(LanguagePreference preference) {
        Language interfaceLanguage = interfaceLanguage(preference);
        List<InterfaceTranslation> layers = new ArrayList<>();
        Set<String> found = new LinkedHashSet<>();
        for (Language language : new LinkedHashSet<>(List.of(interfaceLanguage, ENGLISH, TRADITIONAL_CHINESE))) {
            InterfaceTranslation layer = repository.find(language).without(found);
            if (!layer.isEmpty()) {
                layers.add(layer);
                found.addAll(layer.codes());
            }
        }
        if (layers.isEmpty()) {
            throw new IllegalStateException("服務中沒有任何介面翻譯");
        }
        return new InterfaceTexts(interfaceLanguage, layers);
    }

    /**
     * 匯入一份翻譯檔（主圖的 {@code import}，是 Java 的保留字）：有不能匯入的原因時原本的翻譯不變，
     * 否則整份取代這種語言原本的翻譯，不影響其他語言。
     */
    public TranslationImportResult importTranslation(TranslationFile file) {
        repository.lockImportedRelease();
        List<String> problems = file.problems(original);
        if (!problems.isEmpty()) {
            return TranslationImportResult.rejected(problems);
        }
        repository.replace(file.translation(original));
        return TranslationImportResult.imported(file.missingCodes(original), file.unusedCodes(original));
    }

    /** 產品的版本和上次匯入內建翻譯時不同，才整份覆蓋內建語言並記下版本；使用者匯入的其他語言不變。 */
    public void updateBuiltIns(List<TranslationFile> files, String release) {
        if (repository.lockImportedRelease().filter(release::equals).isPresent()) {
            return;
        }
        for (TranslationFile file : files) {
            List<String> problems = file.problems(original);
            if (!problems.isEmpty()) {
                throw new IllegalStateException("內建翻譯 " + file.getLanguage().tag() + " 不正確：" + problems);
            }
            repository.replace(file.translation(original));
        }
        repository.saveImportedRelease(release);
    }
}
