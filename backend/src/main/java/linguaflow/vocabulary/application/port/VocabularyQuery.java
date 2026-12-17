package linguaflow.vocabulary.application.port;

import java.util.List;

import linguaflow.vocabulary.domain.VocabularyEntry;
import linguaflow.vocabulary.domain.VocabularyStatus;
import linguaflow.vocabulary.domain.VocabularyType;

/** 單字庫的唯讀查詢：整份單字庫與列表的一頁。 */
public interface VocabularyQuery {

    int PAGE_SIZE = 50;

    /** 一頁的項目與符合條件的總筆數。 */
    record Page(List<VocabularyEntry> items, long total) {
    }

    /** 一種語言的詞彙量：單字與片語各算一筆。 */
    record Counts(long total, long mastered, long memorizing) {
    }

    /** 一種語言的詞彙量。 */
    Counts counts(String language);

    /** 一種語言的全部項目。 */
    List<VocabularyEntry> all(String language);

    /** 一種語言、一種類型的一頁，依排列鍵（空值最後）與比對鍵排列；{@code status}、{@code search} 為 null 時不篩選。 */
    Page page(String language, VocabularyType type, VocabularyStatus status, String search, int page);
}
