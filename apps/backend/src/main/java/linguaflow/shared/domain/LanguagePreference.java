package linguaflow.shared.domain;

import java.util.Optional;

/** 使用者的語言偏好：母語與當前學習語言（主圖 LanguagePreference）；其他上下文只依賴這個抽象，由設定實作。 */
public interface LanguagePreference {

    /** 讓偏好生效；後端的設定存入資料庫後下一次讀取就是新的值，不需要另外套用。 */
    void apply();

    /** 偏好已載入；後端的設定在建立時已從資料庫讀入。 */
    boolean isLoaded();

    boolean hasNativeLanguage();

    boolean hasLearningLanguage();

    Optional<Language> getNativeLanguage();

    Optional<Language> getLearningLanguage();
}
