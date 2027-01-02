package linguaflow.lookup.domain;

/** 辭典的一個詞條：詞條本身的寫法、讀音、詞性與一項解釋。 */
public record DictionaryEntry(String headword, String reading, String partOfSpeech, String definition) {
}
