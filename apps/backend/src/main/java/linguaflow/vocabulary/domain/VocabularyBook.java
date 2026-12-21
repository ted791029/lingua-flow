package linguaflow.vocabulary.domain;

import java.util.List;
import java.util.Optional;

import linguaflow.lookup.application.port.JapaneseTokenizer;
import linguaflow.shared.domain.Language;
import linguaflow.shared.domain.MatchKey;

/** 單字庫：加入項目、依單字或片語分頁列出項目，並計算各分頁符合目前條件的筆數（20261218-234241/R-06）。整個服務只有一個。 */
public class VocabularyBook {

    /** 單字庫每一頁的筆數。 */
    public static final int PAGE_SIZE = 50;

    private static final String JAPANESE = "ja";

    private final EntryCatalog catalog;
    private final JapaneseTokenizer tokenizer;

    public VocabularyBook(EntryCatalog catalog, JapaneseTokenizer tokenizer) {
        this.catalog = catalog;
        this.tokenizer = tokenizer;
    }

    /** 加入的結果；{@code created} 為 false 表示內容已在單字庫，回傳的是未更改的既有項目。 */
    public record Added(VocabularyEntry entry, boolean created) {
    }

    /**
     * 加入一筆項目：同一語言中比對鍵相同的已在單字庫時不寫入任何資料並回傳既有的項目（狀態與例句都不改變）；
     * 否則依候選內容建立後存入，不論選擇的狀態都存下它的顯示句為例句。
     *
     * @param nativeLanguage 目前的母語，記為翻譯的語言；尚未設定時為 null
     */
    public Added add(VocabularyCandidate candidate, MasteryStatus masteryStatus, Language nativeLanguage) {
        String language = candidate.getLanguage().primary();
        Optional<VocabularyEntry> existing = find(language, candidate.getText());
        if (existing.isPresent()) {
            return new Added(existing.get(), false);
        }
        String translationLanguage = nativeLanguage == null ? null : nativeLanguage.tag();
        return new Added(catalog.save(new VocabularyEntry(null, language, textOf(candidate), candidate.getEntryType(),
                masteryStatus, candidate.getTranslation(), translationLanguage, candidate.getBaseForm(),
                readingOf(candidate), List.of(new ExampleSentence(null, candidate.getSentence())))), true);
    }

    /** 辭典的詞條就是畫面上的詞時用詞條的寫法（大小寫），否則照畫面的寫法。 */
    private static String textOf(VocabularyCandidate candidate) {
        return isHeadwordItself(candidate) ? candidate.getHeadword() : candidate.getText();
    }

    /**
     * 日文的排列讀音（R-21）：辭典的詞條就是畫面上的詞時用詞條的讀音，否則用依文字本身字面推得的讀音
     * （不用原形的讀音）；兩者都取不到時為 null。
     */
    private String readingOf(VocabularyCandidate candidate) {
        if (!JAPANESE.equals(candidate.getLanguage().primary())) {
            return null;
        }
        String dictionaryReading = candidate.getDictionaryReading();
        if (isHeadwordItself(candidate) && dictionaryReading != null && !dictionaryReading.isBlank()) {
            return dictionaryReading;
        }
        return tokenizer.readingOf(candidate.getText()).orElse(null);
    }

    private static boolean isHeadwordItself(VocabularyCandidate candidate) {
        return candidate.getHeadword() != null
                && MatchKey.of(candidate.getHeadword()).equals(MatchKey.of(candidate.getText()));
    }

    /** 不能加入的原因：要加入的語言不是當前學習語言（或尚未選擇學習語言）；可以加入時為 null。 */
    public String addUnavailableReason(VocabularyCandidate candidate, Language learningLanguage) {
        Language language = candidate.getLanguage();
        if (learningLanguage == null || !learningLanguage.isSameAs(language)) {
            return "語言不是當前學習語言：" + language.tag();
        }
        return null;
    }

    /** 一種語言的全部項目，供插件在字幕上標色。 */
    public List<VocabularyEntry> markedEntries(String language) {
        return catalog.all(language);
    }

    /** 一種語言的詞彙量。 */
    public VocabularySize size(String language) {
        return catalog.size(language);
    }

    /** 刪除項目與它的例句；項目已不存在時同樣成功。 */
    public void remove(VocabularyEntry entry) {
        catalog.remove(entry.id());
    }

    /** 讓單字庫的內容生效；後端的單字庫寫入資料庫後立即生效，不需要另外套用。 */
    public void apply() {
        // 寫入資料庫後下一次讀取就是新的內容
    }

    /** 同一語言中文字相同（不分大小寫等，依比對鍵）的那一筆。 */
    public Optional<VocabularyEntry> find(String language, String text) {
        return catalog.find(language, MatchKey.of(text).value());
    }

    /** 一種語言、一個分頁的一頁項目；狀態與搜尋文字為 null 時不篩選。 */
    public List<VocabularyEntry> listEntries(String language, EntryType entryType, MasteryStatus status,
            String keyword, int page) {
        if (page < 1) {
            throw new IllegalArgumentException("頁次必須從 1 開始");
        }
        return catalog.list(language, entryType, status, keyword, page, PAGE_SIZE);
    }

    /** 一種語言、一個分頁符合目前條件的總筆數，不受頁次影響。 */
    public long countEntries(String language, EntryType entryType, MasteryStatus status, String keyword) {
        return catalog.count(language, entryType, status, keyword);
    }
}
