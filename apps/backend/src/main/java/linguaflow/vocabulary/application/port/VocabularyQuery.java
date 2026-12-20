package linguaflow.vocabulary.application.port;

import java.util.List;

import linguaflow.vocabulary.domain.VocabularyEntry;
import linguaflow.vocabulary.domain.VocabularySize;
import linguaflow.vocabulary.domain.VocabularyBook;

/** 單字庫的唯讀查詢：整份單字庫與列表的一頁。 */
public interface VocabularyQuery {

    int PAGE_SIZE = VocabularyBook.PAGE_SIZE;

    /** 一頁的項目與符合條件的總筆數。 */
    record Page(List<VocabularyEntry> items, long total) {
    }

    /** 一種語言的詞彙量。 */
    VocabularySize counts(String language);

    /** 一種語言的全部項目。 */
    List<VocabularyEntry> all(String language);

}
