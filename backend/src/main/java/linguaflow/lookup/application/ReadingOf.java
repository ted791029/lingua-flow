package linguaflow.lookup.application;

import java.util.Optional;

import org.springframework.stereotype.Service;

/**
 * 日文單字的排列讀音（R-21）：母語有可用的辭典且收錄文字本身時用辭典詞條的讀音，
 * 否則用依文字本身字面推得的讀音（不用原形的讀音）；兩者都取不到時為空，排在所在區塊的最後。
 */
@Service
public class ReadingOf {

    private final LookUpDictionary lookUpDictionary;

    public ReadingOf(LookUpDictionary lookUpDictionary) {
        this.lookUpDictionary = lookUpDictionary;
    }

    public Optional<String> of(String text, String language, String nativeLanguage) {
        if (!"ja".equals(language)) {
            return Optional.empty();
        }
        Optional<String> dictionaryReading = nativeLanguage == null
                ? Optional.empty()
                : lookUpDictionary.entryOf(text, language, nativeLanguage)
                        .map(LookUpDictionary.TextEntry::reading).filter(reading -> !reading.isBlank());
        return dictionaryReading.isPresent() ? dictionaryReading : lookUpDictionary.literalReading(text);
    }
}
