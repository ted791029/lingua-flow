package linguaflow.vocabulary.application;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.lookup.application.LookUpDictionary;
import linguaflow.lookup.application.LookUpDictionary.DictionaryLookup;
import linguaflow.lookup.application.LookUpDictionary.TextEntry;
import linguaflow.lookup.application.ReadingOf;
import linguaflow.settings.application.GetLanguages;
import linguaflow.settings.application.GetLanguages.Languages;
import linguaflow.shared.domain.LanguageCode;
import linguaflow.shared.domain.MatchKey;
import linguaflow.vocabulary.domain.ExampleSentence;
import linguaflow.vocabulary.domain.VocabularyEntry;
import linguaflow.vocabulary.domain.VocabularyEntryRepository;
import linguaflow.vocabulary.domain.VocabularyStatus;
import linguaflow.vocabulary.domain.VocabularyType;

/** 加入單字或片語，也用於再次加入；翻譯與原形由服務依辭典與目前的母語決定（R-06、R-19）。 */
@Service
public class AddVocabularyEntry {

    /** 要加入的內容。 */
    public record Command(String text, VocabularyType type, String language, VocabularyStatus status,
            String exampleOriginal) {
    }

    /** 加入的結果；{@code created} 為 false 表示已在單字庫。 */
    public record Result(VocabularyEntry entry, boolean created) {
    }

    private final VocabularyEntryRepository repository;
    private final GetLanguages getLanguages;
    private final LookUpDictionary lookUpDictionary;
    private final ReadingOf readingOf;

    public AddVocabularyEntry(VocabularyEntryRepository repository, GetLanguages getLanguages,
            LookUpDictionary lookUpDictionary, ReadingOf readingOf) {
        this.repository = repository;
        this.getLanguages = getLanguages;
        this.lookUpDictionary = lookUpDictionary;
        this.readingOf = readingOf;
    }

    /**
     * @throws IllegalArgumentException 內容空白或語言標籤不合格
     * @throws NotLearningLanguageException 語言不是當前學習語言或尚未選擇學習語言
     */
    @Transactional
    public Result execute(Command command) {
        if (command.text() == null || command.text().isBlank() || command.exampleOriginal() == null
                || command.exampleOriginal().isBlank()) {
            throw new IllegalArgumentException("單字與例句不能是空白");
        }
        LanguageCode language = LanguageCode.of(command.language());
        Languages languages = getLanguages.execute();
        if (languages.learningLanguage().isEmpty() || !languages.learningLanguage().get().isSameAs(language)) {
            throw new NotLearningLanguageException("語言不是當前學習語言：" + command.language());
        }
        String primary = language.primary();
        Optional<VocabularyEntry> existing = repository.findByLanguageAndMatchKey(primary,
                MatchKey.of(command.text()).value());
        if (existing.isPresent()) {
            VocabularyEntry entry = existing.get();
            entry.addAgain(command.status(), command.exampleOriginal());
            return new Result(repository.save(entry), false);
        }
        return new Result(repository.save(newEntry(command, primary, languages)), true);
    }

    private VocabularyEntry newEntry(Command command, String primary, Languages languages) {
        Optional<TextEntry> textEntry = lookUpDictionary.entryOf(command.text(), primary);
        String text = textEntry.map(TextEntry::headword).orElse(command.text());
        String translation = null;
        String translationLanguage = null;
        String lemma = null;
        String nativeLanguageTag = languages.nativeLanguage().map(LanguageCode::tag).orElse(null);
        String reading = readingOf.of(command.text(), primary, nativeLanguageTag).orElse(null);
        if (languages.nativeLanguage().isPresent()) {
            String nativeTag = languages.nativeLanguage().get().tag();
            DictionaryLookup lookup = lookUpDictionary.lookUp(command.text(), command.type().value(), primary,
                    nativeTag);
            if ("found".equals(lookup.result())) {
                translation = lookup.translationToSave();
                translationLanguage = translation == null ? null : nativeTag;
                lemma = lookup.lemma();
            }
        }
        return new VocabularyEntry(null, primary, text, command.type(), command.status(), translation,
                translationLanguage, lemma, sortKey(primary, command.text(), reading),
                List.of(new ExampleSentence(null, command.exampleOriginal())));
    }

    /** 列表的排列鍵：日文為平假名讀音，取不到讀音時為空；其他語言同比對鍵。 */
    private static String sortKey(String language, String text, String reading) {
        if ("ja".equals(language)) {
            return reading == null || reading.isBlank() ? null : reading;
        }
        return MatchKey.of(text).value();
    }
}
