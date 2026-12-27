package linguaflow.vocabulary.domain;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/** 單字庫的分頁讀取：依排列鍵（空值最後）與比對鍵排列；狀態與搜尋文字為 null 時不篩選。 */
public interface EntryCatalog {

    List<VocabularyEntry> list(String language, EntryType entryType, MasteryStatus status, String keyword, int page,
            int pageSize);

    /** 同一語言（主語言子標籤）、比對鍵相同的那一筆。 */
    Optional<VocabularyEntry> find(String language, String matchKey);

    /** 保存並回傳含識別的項目。 */
    VocabularyEntry save(VocabularyEntry entry);

    long count(String language, EntryType entryType, MasteryStatus status, String keyword);

    /** 一種語言在某一天加入、目前是「記憶中」的項目數。 */
    long countMemorizingAddedOn(String language, LocalDate date);

    /** 一種語言的詞彙量。 */
    VocabularySize size(String language);

    /** 一種語言的全部項目。 */
    List<VocabularyEntry> all(String language);

    /** 一種語言「記憶中」的項目，單字與片語一起，依加入順序。 */
    List<VocabularyEntry> memorizing(String language);

    /** 刪除項目與它的例句；項目已不存在時不做事。 */
    void remove(long id);
}
