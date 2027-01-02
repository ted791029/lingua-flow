package linguaflow.lookup.application;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.lookup.application.port.AiService;
import linguaflow.lookup.application.port.JapaneseTokenizer;
import linguaflow.lookup.domain.AiExplanation;
import linguaflow.lookup.domain.Dictionary;
import linguaflow.lookup.domain.DictionaryEntry;
import linguaflow.lookup.domain.DictionaryExplanation;
import linguaflow.lookup.domain.DictionaryExplanation.Result;
import linguaflow.lookup.domain.ExplanationContext;
import linguaflow.shared.domain.Language;
import linguaflow.shared.domain.MatchKey;

/**
 * 查詢解釋：查詢母語辭典，取原形（R-06）、回傳解釋與將存的翻譯（R-19），辭典只提供繁體中文解釋（R-05）；
 * 或請 AI 依原句與前後的字幕句以母語解釋選取的內容。
 */
@Service
public class ExplanationQuery {

    /** 一項解釋。 */
    public record Sense(String partOfSpeech, String definition) {
    }

    /** 查詢結果，供其他上下文使用。{@code result} 為 found、not_found 或 no_dictionary。 */
    public record DictionaryLookup(String result, String lemma, List<Sense> senses, String translationToSave) {
    }

    /** 單字庫項目的查詢結果：辭典解釋與項目文字本身的標音；沒有標音時 {@code transcription} 為 null。 */
    public record RecordedLookup(DictionaryLookup dictionary, Transcriptions.Found transcription) {
    }

    /** 辭典對文字本身的詞條：詞條的寫法與讀音。 */
    public record TextEntry(String headword, String reading) {
    }

    private final List<Dictionary> dictionaries;
    private final JapaneseTokenizer tokenizer;
    private final AiService aiService;

    private final Transcriptions transcriptions;

    public ExplanationQuery(List<Dictionary> dictionaries, JapaneseTokenizer tokenizer, AiService aiService,
            Transcriptions transcriptions) {
        this.transcriptions = transcriptions;
        this.dictionaries = dictionaries;
        this.tokenizer = tokenizer;
        this.aiService = aiService;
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

    /**
     * 查詢單字庫項目：項目記有原形時查原形，否則只查項目的文字，不另外推算原形；不帶將存的翻譯。
     * 標音是項目文字本身的，和有沒有辭典解釋無關。
     */
    @Transactional(readOnly = true)
    public RecordedLookup lookUpRecorded(String text, String recordedLemma, String language, String nativeLanguage) {
        return new RecordedLookup(explainRecorded(text, recordedLemma, language, nativeLanguage),
                transcriptions.lookUp(text, language).orElse(null));
    }

    private DictionaryLookup explainRecorded(String text, String recordedLemma, String language,
            String nativeLanguage) {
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
        return new DictionaryLookup(lookup.result(), lookup.lemma(), lookup.senses(), null);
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

    /**
     * @param context 選填；網站單字庫依例句解釋時沒有上下文
     * @throws IllegalArgumentException 任何一項內容是空白
     * @throws AiExplanationFailedException AI 服務失敗
     */
    public AiExplanation askAi(String text, String sentence, ExplanationContext context, String language,
            String nativeLanguage) {
        for (String value : new String[] {text, sentence, language, nativeLanguage}) {
            if (value == null || value.isBlank()) {
                throw new IllegalArgumentException("請 AI 解釋的內容不能是空白");
            }
        }
        return aiService.explain(text, sentence, context, language, nativeLanguage);
    }

    private Optional<Dictionary> dictionaryFor(String language, String nativeLanguage) {
        return dictionaryOf(language).filter(dictionary -> dictionary.isAvailable(nativeLanguage));
    }

    private Optional<Dictionary> dictionaryOf(String language) {
        String primary = Language.of(language).primary();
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
        return dictionary.explain(text);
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
        return new DictionaryLookup(result, explanation.lemma(), senses, translation);
    }
}
