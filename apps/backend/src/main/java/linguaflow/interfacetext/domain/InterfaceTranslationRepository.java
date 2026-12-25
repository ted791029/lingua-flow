package linguaflow.interfacetext.domain;

import java.util.Optional;

import linguaflow.shared.domain.Language;

/** 保存每種語言的介面翻譯，以及上次匯入內建翻譯的版本識別。 */
public interface InterfaceTranslationRepository {

    /** 這種語言的介面翻譯；沒有任何文字時是空的翻譯。 */
    InterfaceTranslation find(Language language);

    /** 整份取代這種語言原本的翻譯，不影響其他語言。 */
    void replace(InterfaceTranslation translation);

    /**
     * 鎖住介面翻譯直到這筆交易結束，讓匯入與更新內建翻譯依序執行，並讀出上次匯入內建翻譯的版本識別；從未匯入時為空。
     */
    Optional<String> lockImportedRelease();

    void saveImportedRelease(String release);
}
