package linguaflow.vocabulary.domain;

import java.util.Optional;

public interface VocabularyEntryRepository {

    /** 同一語言（主語言子標籤）、比對鍵相同的那一筆。 */
    Optional<VocabularyEntry> findByLanguageAndMatchKey(String language, String matchKey);

    Optional<VocabularyEntry> findById(long id);

    /** 鎖定該筆項目直到交易結束再回傳，讓對同一項目的寫入依序執行。 */
    Optional<VocabularyEntry> findByIdForUpdate(long id);

    /** 刪除項目與它的例句；項目已不存在時不做事。 */
    void deleteById(long id);

    /** 保存並回傳含識別的項目。 */
    VocabularyEntry save(VocabularyEntry entry);
}
