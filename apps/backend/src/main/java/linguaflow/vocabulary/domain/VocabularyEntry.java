package linguaflow.vocabulary.domain;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import linguaflow.shared.domain.MatchKey;

/** 單字庫項目：同一語言、比對鍵相同的文字只有一筆；只存翻譯，不存解釋。 */
public final class VocabularyEntry {

    /** 一個項目最多保留的例句數，超過時捨棄最舊的。 */
    public static final int MAX_EXAMPLES = 3;

    private final Long id;
    private final String language;
    private final String text;
    private final VocabularyType type;
    private VocabularyStatus status;
    private String translation;
    private String translationLanguage;
    private final String lemma;
    private final String sortKey;
    private final List<ExampleSentence> examples;

    public VocabularyEntry(Long id, String language, String text, VocabularyType type, VocabularyStatus status,
            String translation, String translationLanguage, String lemma, String sortKey,
            List<ExampleSentence> examples) {
        this.id = id;
        this.language = Objects.requireNonNull(language, "language");
        this.text = Objects.requireNonNull(text, "text");
        this.type = Objects.requireNonNull(type, "type");
        this.status = Objects.requireNonNull(status, "status");
        this.translation = translation;
        this.translationLanguage = translation == null ? null : translationLanguage;
        this.lemma = lemma;
        this.sortKey = sortKey;
        this.examples = new ArrayList<>(examples);
    }

    /** 同一語言內判定同一筆與搜尋用的比對鍵。 */
    public String matchKey() {
        return MatchKey.of(text).value();
    }

    /** 再次加入：保留第一次的文字、原形與翻譯，更新狀態並補上例句（原文相同的不重複，超過上限捨棄最舊的）。 */
    public void addAgain(VocabularyStatus newStatus, String exampleOriginal) {
        this.status = newStatus;
        addExample(exampleOriginal);
    }

    /** 切換狀態；已經是該狀態時維持不變。 */
    public void changeStatus(VocabularyStatus newStatus) {
        this.status = Objects.requireNonNull(newStatus, "status");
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
    public boolean changeTranslation(String newTranslation, String nativeLanguage) {
        String stripped = newTranslation == null ? "" : newTranslation.strip();
        if (stripped.isEmpty()) {
            return false;
        }
        this.translation = stripped;
        this.translationLanguage = nativeLanguage;
        return true;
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

    public VocabularyType type() {
        return type;
    }

    public VocabularyStatus status() {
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

    public String sortKey() {
        return sortKey;
    }

    public List<ExampleSentence> examples() {
        return List.copyOf(examples);
    }
}
