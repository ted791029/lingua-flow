package linguaflow.settings.domain;

import java.util.Optional;

import linguaflow.shared.domain.Language;
import linguaflow.shared.domain.LanguagePreference;

/** 使用者的設定：母語與當前學習語言，只有一份。學習語言只保存主語言子標籤。 */
public final class Settings implements LanguagePreference {

    private Language nativeLanguage;
    private Language learningLanguage;

    public Settings(Language nativeLanguage, Language learningLanguage) {
        this.nativeLanguage = nativeLanguage;
        this.learningLanguage = learningLanguage == null ? null : Language.of(learningLanguage.primary());
    }

    /** 更改母語；與當前學習語言是同一種語言時不改並回傳 false。 */
    public boolean setNativeLanguage(Language language) {
        if (learningLanguage != null && language.isSameAs(learningLanguage)) {
            return false;
        }
        nativeLanguage = language;
        return true;
    }

    /** 選擇當前學習語言；與母語是同一種語言時不改並回傳 false。 */
    public boolean chooseLearningLanguage(Language language) {
        if (nativeLanguage != null && language.isSameAs(nativeLanguage)) {
            return false;
        }
        learningLanguage = Language.of(language.primary());
        return true;
    }

    @Override
    public void apply() {
        // 後端的設定寫入資料庫後立即生效
    }

    @Override
    public boolean isLoaded() {
        return true;
    }

    @Override
    public boolean hasNativeLanguage() {
        return nativeLanguage != null;
    }

    @Override
    public boolean hasLearningLanguage() {
        return learningLanguage != null;
    }

    @Override
    public Optional<Language> getNativeLanguage() {
        return Optional.ofNullable(nativeLanguage);
    }

    @Override
    public Optional<Language> getLearningLanguage() {
        return Optional.ofNullable(learningLanguage);
    }

    public Optional<Language> nativeLanguage() {
        return getNativeLanguage();
    }

    public Optional<Language> learningLanguage() {
        return getLearningLanguage();
    }
}
