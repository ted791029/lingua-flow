package linguaflow.lookup.domain;

import java.util.List;
import java.util.Optional;

/** 查詢辭典的結果：有收錄（含解釋所屬的原形）、辭典沒有收錄，或沒有可用的母語辭典。 */
public record DictionaryExplanation(Result result, String lemma, List<DictionaryEntry> entries) {

    public enum Result {
        FOUND,
        NOT_FOUND,
        NO_DICTIONARY
    }

    public static DictionaryExplanation found(String lemma, List<DictionaryEntry> entries) {
        return new DictionaryExplanation(Result.FOUND, lemma, List.copyOf(entries));
    }

    public static DictionaryExplanation notFound() {
        return new DictionaryExplanation(Result.NOT_FOUND, null, List.of());
    }

    public static DictionaryExplanation noDictionary() {
        return new DictionaryExplanation(Result.NO_DICTIONARY, null, List.of());
    }

    /** 解釋所屬的詞的音標；沒有音標或沒有解釋時為空。 */
    public Optional<String> phonetic() {
        return entries.stream().map(DictionaryEntry::phonetic).filter(p -> p != null && !p.isBlank()).findFirst();
    }

    /** 第一項解釋的意思；沒有可存的意思時為 null。 */
    public String getFirstMeaning() {
        return translationToSave().orElse(null);
    }

    /** 第一項解釋所屬詞條的讀音；沒有時為 null。 */
    public String getReading() {
        return entries.stream().map(DictionaryEntry::reading).filter(r -> r != null && !r.isBlank()).findFirst()
                .orElse(null);
    }

    /** 第一項解釋所屬詞條的寫法；沒有解釋時為 null。 */
    public String getHeadword() {
        return entries.stream().findFirst().map(DictionaryEntry::headword).orElse(null);
    }

    /** 加入單字庫時將存的翻譯；沒有可存的意思時為空。 */
    public Optional<String> translationToSave() {
        return entries.stream().findFirst().flatMap(entry -> TranslationExcerpt.of(entry.definition()));
    }
}
