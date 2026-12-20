package linguaflow.lookup.domain;

import java.io.IOException;
import java.nio.file.Path;
import java.util.List;
import java.util.Optional;

/** 某一種語言的母語（繁體中文）辭典；查詢只讀本機資料庫（R-05）。 */
public interface Dictionary {

    /** 辭典收錄的語言（主語言子標籤）。 */
    String language();

    /** 這個語言的辭典已匯入（資料庫中有這個語言的詞條）；尚未匯入時查詢回覆沒有可用的辭典。 */
    boolean isImported();

    /** 辭典只提供繁體中文解釋；母語是繁體中文且辭典已匯入時才可用。 */
    default boolean isAvailable(String nativeLanguage) {
        return "zh-Hant".equalsIgnoreCase(nativeLanguage) && isImported();
    }

    /** 辭典的解釋：有收錄時是詞條，沒有收錄時是 not found（不含原形的推算）。 */
    default DictionaryExplanation explain(String text) {
        List<DictionaryEntry> entries = find(text);
        return entries.isEmpty() ? DictionaryExplanation.notFound() : DictionaryExplanation.found(null, entries);
    }

    /**
     * 匯入這個語言的辭典檔：在同一個交易中整批取代原本的辭典，失敗時保留匯入前的辭典。
     * （主圖的操作名稱是 import，Java 的保留字不能當方法名稱，所以叫 importDictionary。）
     */
    void importDictionary(Path source) throws IOException;

    /** 依比對鍵找出詞條，依辭典的順序排列；沒有收錄時為空。 */
    List<DictionaryEntry> find(String text);

    /** 辭典詞形變化欄位中的原形；沒有時為空。 */
    Optional<String> lemmaOf(String text);
}
