package linguaflow.settings.domain;

import java.util.Optional;

import linguaflow.shared.domain.LanguageCode;

/** 使用者的設定：母語與當前學習語言，只有一份。學習語言只保存主語言子標籤。 */
public final class Settings {

    private LanguageCode nativeLanguage;
    private LanguageCode learningLanguage;

    public Settings(LanguageCode nativeLanguage, LanguageCode learningLanguage) {
        this.nativeLanguage = nativeLanguage;
        this.learningLanguage = learningLanguage == null ? null : LanguageCode.of(learningLanguage.primary());
    }

    /** 更改母語；與當前學習語言是同一種語言時不改並回傳 false。 */
    public boolean setNativeLanguage(LanguageCode language) {
        if (learningLanguage != null && language.isSameAs(learningLanguage)) {
            return false;
        }
        nativeLanguage = language;
        return true;
    }

    /** 選擇當前學習語言；與母語是同一種語言時不改並回傳 false。 */
    public boolean chooseLearningLanguage(LanguageCode language) {
        if (nativeLanguage != null && language.isSameAs(nativeLanguage)) {
            return false;
        }
        learningLanguage = LanguageCode.of(language.primary());
        return true;
    }

    public Optional<LanguageCode> nativeLanguage() {
        return Optional.ofNullable(nativeLanguage);
    }

    public Optional<LanguageCode> learningLanguage() {
        return Optional.ofNullable(learningLanguage);
    }
}
