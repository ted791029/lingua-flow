package linguaflow.lookup.adapter.dictionaryimport;

/** 辭典讀取器把讀到的內容依辭典順序交給匯入命令寫入。 */
public interface DictionarySink {

    /** 一項解釋；同一個詞的多項解釋依辭典的順序呼叫。 */
    void entry(String headword, String phonetic, String reading, String partOfSpeech, String definition);

    /** 一個詞形變化與它的原形。 */
    void inflection(String inflected, String lemma);

    /** 沒有解釋、改用轉址目標解釋的詞。 */
    void redirect(String headword, String target);
}
