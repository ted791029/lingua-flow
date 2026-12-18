package linguaflow.lookup.domain;

import java.util.List;
import java.util.Optional;

/** 某一種語言的母語（繁體中文）辭典；查詢只讀本機資料庫（R-05）。 */
public interface Dictionary {

    /** 辭典收錄的語言（主語言子標籤）。 */
    String language();

    /** 依比對鍵找出詞條，依辭典的順序排列；沒有收錄時為空。 */
    List<DictionaryEntry> find(String text);

    /** 辭典詞形變化欄位中的原形；沒有時為空。 */
    Optional<String> lemmaOf(String text);
}
