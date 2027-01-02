package linguaflow.settings.domain;

import java.util.Collections;
import java.util.Map;
import java.util.Optional;
import java.util.SortedMap;
import java.util.TreeMap;

import linguaflow.shared.domain.Language;
import linguaflow.shared.domain.LanguagePreference;

/** 使用者的設定：母語、當前學習語言與每種學習語言選的語音，只有一份。學習語言只保存主語言子標籤。 */
public final class Settings implements LanguagePreference {

    private Language nativeLanguage;
    private Language learningLanguage;
    /** 以主語言子標籤為鍵；沒有列出的語言是「自動」。 */
    private final SortedMap<String, VoiceChoice> voiceChoices = new TreeMap<>();

    public Settings(Language nativeLanguage, Language learningLanguage) {
        this(nativeLanguage, learningLanguage, Map.of());
    }

    public Settings(Language nativeLanguage, Language learningLanguage, Map<String, VoiceChoice> voiceChoices) {
        this.voiceChoices.putAll(voiceChoices);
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

    /** 一種語言選的語音；地區不同視為同一種語言。 */
    public VoiceChoice voiceChoiceFor(Language language) {
        return voiceChoices.getOrDefault(language.primary(), VoiceChoice.automatic());
    }

    /** 選擇一種語言的語音；選「自動」就是不留選擇，其他語言不變。 */
    public void chooseVoice(Language language, VoiceChoice choice) {
        if (choice.isAutomatic()) {
            voiceChoices.remove(language.primary());
        } else {
            voiceChoices.put(language.primary(), choice);
        }
    }

    /** 有選語音的語言（主語言子標籤）與它的語音，依語言排序。 */
    public SortedMap<String, VoiceChoice> voiceChoices() {
        return Collections.unmodifiableSortedMap(voiceChoices);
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
