package linguaflow.lookup.domain;

/** 辭典的一個詞條：詞條本身的寫法、音標、讀音、詞性與一項解釋。 */
public record DictionaryEntry(String headword, String phonetic, String reading, String partOfSpeech,
        String definition) {
}
