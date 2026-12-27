package linguaflow.vocabulary.domain;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import linguaflow.shared.domain.Language;
import linguaflow.shared.domain.MatchKey;

/** 單字庫項目：同一語言、比對鍵相同的文字只有一筆；只存翻譯，不存解釋。 */
public final class VocabularyEntry {

    /** 一個項目最多保留的例句數，超過時捨棄最舊的。 */
    public static final int MAX_EXAMPLES = 3;

    /** 依讀音排列的語言。 */
    private static final String JAPANESE = "ja";

    private final Long id;
    private final String language;
    private final String text;
    private final EntryType type;
    private MasteryStatus status;
    private String translation;
    private String translationLanguage;
    private final String lemma;
    private final String reading;
    private final List<ExampleSentence> examples;
    private final LocalDate addedOn;

    public VocabularyEntry(Long id, String language, String text, EntryType type, MasteryStatus status,
            String translation, String translationLanguage, String lemma, String reading,
            List<ExampleSentence> examples, LocalDate addedOn) {
        this.addedOn = addedOn;
        this.id = id;
        this.language = Objects.requireNonNull(language, "language");
        this.text = Objects.requireNonNull(text, "text");
        this.type = Objects.requireNonNull(type, "type");
        this.status = Objects.requireNonNull(status, "status");
        this.translation = translation;
        this.translationLanguage = translation == null ? null : translationLanguage;
        this.lemma = lemma;
        this.reading = reading == null || reading.isBlank() ? null : reading;
        this.examples = new ArrayList<>(examples);
    }

    /** 同一語言內判定同一筆與搜尋用的比對鍵。 */
    public String matchKey() {
        return MatchKey.of(text).value();
    }

    /**
     * 切換狀態；只有從已熟練切回記憶中、且這次的顯示句不是 YouTube 自動翻譯的字幕時，才把顯示句存為例句，
     * 網站切換（沒有顯示句）與其他方向都不存例句。
     *
     * @return 狀態有改變時為 true
     */
    public boolean switchStatus(MasteryStatus newStatus, String sentence, boolean autoTranslated) {
        Objects.requireNonNull(newStatus, "status");
        MasteryStatus before = this.status;
        this.status = newStatus;
        if (before == MasteryStatus.MASTERED && newStatus == MasteryStatus.LEARNING && sentence != null
                && !sentence.isBlank() && !autoTranslated) {
            addExample(sentence);
        }
        return before != newStatus;
    }

    public void addExample(String original) {
        if (examples.stream().anyMatch(example -> example.original().equals(original))) {
            return;
        }
        examples.add(new ExampleSentence(null, original));
        while (examples.size() > MAX_EXAMPLES) {
            examples.remove(0);
        }
    }

    /**
     * 使用者修改翻譯：照送出的內容去除前後空白後儲存，翻譯的語言記為修改當時的母語。
     *
     * @return 去除前後空白後是空白時不改並回傳 false
     */
    public boolean editTranslation(String newTranslation, Language nativeLanguage) {
        String stripped = newTranslation == null ? "" : newTranslation.strip();
        if (stripped.isEmpty()) {
            return false;
        }
        this.translation = stripped;
        this.translationLanguage = nativeLanguage == null ? null : nativeLanguage.tag();
        return true;
    }

    public String getText() {
        return text;
    }

    public String getTranslation() {
        return translation;
    }

    public MasteryStatus getMasteryStatus() {
        return status;
    }

    public EntryType getEntryType() {
        return type;
    }

    /** 日文項目在加入當下記下的平假名讀音，用於排列；取不到讀音或不是日文時為 null。 */
    public String getReading() {
        return reading;
    }

    /** 加入當下記下的原形；沒有記下時為 null。 */
    public String getBaseForm() {
        return lemma;
    }

    public List<ExampleSentence> getExamples() {
        return examples();
    }

    /** 加入單字庫的當地日期；沒有記下加入日期的項目為 null（20261225-153844/FR-019）。 */
    public LocalDate addedOn() {
        return addedOn;
    }

    public Long id() {
        return id;
    }

    public String language() {
        return language;
    }

    public String text() {
        return text;
    }

    public EntryType type() {
        return type;
    }

    public MasteryStatus status() {
        return status;
    }

    public String translation() {
        return translation;
    }

    public String translationLanguage() {
        return translationLanguage;
    }

    public String lemma() {
        return lemma;
    }

    /** 列表的排列鍵：日文為平假名讀音，取不到讀音時為 null（排在最後）；其他語言同比對鍵。 */
    public String sortKey() {
        return JAPANESE.equals(language) ? reading : matchKey();
    }

    public List<ExampleSentence> examples() {
        return List.copyOf(examples);
    }
}
