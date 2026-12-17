package linguaflow.lookup.application;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.lookup.application.port.JapaneseTokenizer;
import linguaflow.lookup.domain.Dictionary;
import linguaflow.lookup.domain.DictionaryEntry;
import linguaflow.lookup.domain.DictionaryExplanation;
import linguaflow.lookup.domain.DictionaryExplanation.Result;
import linguaflow.shared.domain.LanguageCode;
import linguaflow.shared.domain.MatchKey;

/** 查詢母語辭典：取原形（R-06）、回傳解釋與將存的翻譯（R-19）。辭典只提供繁體中文解釋（R-05）。 */
@Service
public class LookUpDictionary {

    private static final String SUPPORTED_NATIVE_LANGUAGE = "zh-Hant";

    /** 一項解釋。 */
    public record Sense(String partOfSpeech, String definition) {
    }

    /** 查詢結果，供其他上下文使用。{@code result} 為 found、not_found 或 no_dictionary。 */
    public record DictionaryLookup(String result, String lemma, String phonetic, List<Sense> senses,
            String translationToSave) {
    }

    /** 辭典對文字本身的詞條：詞條的寫法與讀音。 */
    public record TextEntry(String headword, String reading) {
    }

    private final List<Dictionary> dictionaries;
    private final JapaneseTokenizer tokenizer;

    public LookUpDictionary(List<Dictionary> dictionaries, JapaneseTokenizer tokenizer) {
        this.dictionaries = dictionaries;
        this.tokenizer = tokenizer;
    }

    /** 查詢畫面上選取的文字：單字先取原形，原形查不到時改查畫面文字；片語只以畫面文字查詢。 */
    @Transactional(readOnly = true)
    public DictionaryLookup lookUp(String text, String type, String language, String nativeLanguage) {
        Optional<Dictionary> dictionary = dictionaryFor(language, nativeLanguage);
        if (dictionary.isEmpty()) {
            return toLookup(DictionaryExplanation.noDictionary());
        }
        DictionaryExplanation explanation = null;
        if ("word".equals(type)) {
            explanation = explainLemma(dictionary.get(), text);
        }
        if (explanation == null) {
            explanation = explainText(dictionary.get(), text);
        }
        return toLookup(explanation);
    }

    /** 查詢單字庫項目：項目記有原形時查原形，否則只查項目的文字，不另外推算原形；不帶將存的翻譯。 */
    @Transactional(readOnly = true)
    public DictionaryLookup lookUpRecorded(String text, String recordedLemma, String language, String nativeLanguage) {
        Optional<Dictionary> dictionary = dictionaryFor(language, nativeLanguage);
        if (dictionary.isEmpty()) {
            return toLookup(DictionaryExplanation.noDictionary());
        }
        DictionaryExplanation explanation = null;
        if (recordedLemma != null) {
            List<DictionaryEntry> entries = dictionary.get().find(recordedLemma);
            if (!entries.isEmpty()) {
                explanation = DictionaryExplanation.found(differentFrom(text, recordedLemma), entries);
            }
        }
        if (explanation == null) {
            explanation = explainText(dictionary.get(), text);
        }
        DictionaryLookup lookup = toLookup(explanation);
        return new DictionaryLookup(lookup.result(), lookup.lemma(), lookup.phonetic(), lookup.senses(), null);
    }

    /** 辭典對文字本身的詞條（詞條的寫法與讀音）；沒有辭典或沒有收錄時為空。 */
    @Transactional(readOnly = true)
    public Optional<TextEntry> entryOf(String text, String language) {
        return dictionaryOf(language)
                .flatMap(dictionary -> dictionary.find(text).stream().findFirst())
                .map(entry -> new TextEntry(entry.headword(), entry.reading()));
    }

    /** 母語有可用的辭典時，辭典對文字本身的詞條；母語沒有可用的辭典或沒有收錄時為空。 */
    @Transactional(readOnly = true)
    public Optional<TextEntry> entryOf(String text, String language, String nativeLanguage) {
        return dictionaryFor(language, nativeLanguage)
                .flatMap(dictionary -> dictionary.find(text).stream().findFirst())
                .map(entry -> new TextEntry(entry.headword(), entry.reading()));
    }

    /** 日文依字面推得的平假名讀音；取不到時為空。 */
    public Optional<String> literalReading(String text) {
        return tokenizer.literalReading(text);
    }

    private Optional<Dictionary> dictionaryFor(String language, String nativeLanguage) {
        if (!SUPPORTED_NATIVE_LANGUAGE.equalsIgnoreCase(nativeLanguage)) {
            return Optional.empty();
        }
        return dictionaryOf(language);
    }

    private Optional<Dictionary> dictionaryOf(String language) {
        String primary = LanguageCode.of(language).primary();
        return dictionaries.stream().filter(d -> d.language().equals(primary)).findFirst();
    }

    private DictionaryExplanation explainLemma(Dictionary dictionary, String text) {
        Optional<String> lemma = "ja".equals(dictionary.language())
                ? tokenizer.baseFormOfFirstContentWord(text)
                : dictionary.lemmaOf(text);
        if (lemma.isEmpty() || sameText(lemma.get(), text)) {
            return null;
        }
        List<DictionaryEntry> entries = dictionary.find(lemma.get());
        return entries.isEmpty() ? null : DictionaryExplanation.found(lemma.get(), entries);
    }

    private static DictionaryExplanation explainText(Dictionary dictionary, String text) {
        List<DictionaryEntry> entries = dictionary.find(text);
        return entries.isEmpty() ? DictionaryExplanation.notFound() : DictionaryExplanation.found(null, entries);
    }

    private static String differentFrom(String text, String lemma) {
        return sameText(text, lemma) ? null : lemma;
    }

    private static boolean sameText(String a, String b) {
        return MatchKey.of(a).equals(MatchKey.of(b));
    }

    private static DictionaryLookup toLookup(DictionaryExplanation explanation) {
        String result = switch (explanation.result()) {
            case FOUND -> "found";
            case NOT_FOUND -> "not_found";
            case NO_DICTIONARY -> "no_dictionary";
        };
        List<Sense> senses = explanation.entries().stream()
                .map(entry -> new Sense(entry.partOfSpeech(), entry.definition())).toList();
        String translation = explanation.result() == Result.FOUND
                ? explanation.translationToSave().orElse(null)
                : null;
        return new DictionaryLookup(result, explanation.lemma(), explanation.phonetic().orElse(null), senses,
                translation);
    }
}
