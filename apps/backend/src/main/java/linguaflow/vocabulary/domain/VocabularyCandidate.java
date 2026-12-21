package linguaflow.vocabulary.domain;

import linguaflow.shared.domain.Language;

/**
 * 要加入單字庫的內容：選取的文字、所在的顯示句，以及辭典查到的翻譯、詞條寫法、原形與讀音（沒有時為 null）。
 * 字幕是不是 YouTube 自動翻譯由插件判定，自動翻譯的字幕不會送到服務，所以這裡沒有這一項。
 */
public final class VocabularyCandidate {

    private final String text;
    private final EntryType entryType;
    private final String sentence;
    private final Language language;
    private final String translation;
    private final String headword;
    private final String baseForm;
    private final String dictionaryReading;

    public VocabularyCandidate(String text, EntryType entryType, String sentence, Language language,
            String translation, String headword, String baseForm, String dictionaryReading) {
        this.text = text;
        this.entryType = entryType;
        this.sentence = sentence;
        this.language = language;
        this.translation = translation;
        this.headword = headword;
        this.baseForm = baseForm;
        this.dictionaryReading = dictionaryReading;
    }

    public String getText() {
        return text;
    }

    public EntryType getEntryType() {
        return entryType;
    }

    /** 選取內容所在的顯示句，加入後存為例句。 */
    public String getSentence() {
        return sentence;
    }

    public Language getLanguage() {
        return language;
    }

    /** 辭典的第一個意思；查不到時為 null，不存機器翻譯。 */
    public String getTranslation() {
        return translation;
    }

    /** 辭典詞條的寫法；辭典沒有收錄時為 null。 */
    public String getHeadword() {
        return headword;
    }

    public String getBaseForm() {
        return baseForm;
    }

    /** 母語辭典詞條的讀音；母語沒有可用的辭典、沒有收錄或沒有讀音時為 null。 */
    public String getDictionaryReading() {
        return dictionaryReading;
    }
}
