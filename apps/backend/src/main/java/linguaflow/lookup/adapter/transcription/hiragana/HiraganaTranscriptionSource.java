package linguaflow.lookup.adapter.transcription.hiragana;

import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;

import org.springframework.stereotype.Component;

import linguaflow.lookup.application.port.JapaneseTokenizer;
import linguaflow.lookup.domain.Dictionary;
import linguaflow.lookup.domain.Transcription;
import linguaflow.lookup.domain.TranscriptionKind;
import linguaflow.lookup.domain.TranscriptionReading;
import linguaflow.lookup.domain.TranscriptionSource;
import linguaflow.shared.domain.Language;
import linguaflow.shared.domain.MatchKey;

/**
 * 日文的平假名讀音：先取辭典中文字本身的讀音，沒有才依字面推算，規則和加入單字庫時相同（20261230-233556/R-02）。
 */
@Component
class HiraganaTranscriptionSource implements TranscriptionSource {

    private static final Language JAPANESE = Language.of("ja");

    /** 只有假名（含長音、間隔號與半形片假名）、標點與空白。 */
    private static final Pattern KANA_ONLY = Pattern.compile("[\\u3041-\\u30FF\\uFF66-\\uFF9F\\p{P}\\s]*");

    private final List<Dictionary> dictionaries;
    private final JapaneseTokenizer tokenizer;

    HiraganaTranscriptionSource(List<Dictionary> dictionaries, JapaneseTokenizer tokenizer) {
        this.dictionaries = dictionaries;
        this.tokenizer = tokenizer;
    }

    @Override
    public Language language() {
        return JAPANESE;
    }

    @Override
    public Optional<Transcription> find(String text) {
        if (KANA_ONLY.matcher(text).matches()) {
            return Optional.empty();
        }
        return dictionaryReading(text).or(() -> tokenizer.readingOf(text))
                .map(reading -> new Transcription(TranscriptionKind.HIRAGANA,
                        List.of(new TranscriptionReading(reading, null))));
    }

    /** 詞條就是這段文字時詞條的讀音。 */
    private Optional<String> dictionaryReading(String text) {
        return dictionaries.stream().filter(dictionary -> JAPANESE.primary().equals(dictionary.language()))
                .findFirst()
                .flatMap(dictionary -> dictionary.find(text).stream().findFirst())
                .filter(entry -> MatchKey.of(entry.headword()).equals(MatchKey.of(text)))
                .map(entry -> entry.reading())
                .filter(reading -> reading != null && !reading.isBlank());
    }
}
