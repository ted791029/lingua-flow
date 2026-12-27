package linguaflow.vocabulary.application;

import java.time.OffsetDateTime;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.lookup.application.ExplanationQuery;
import linguaflow.lookup.application.ExplanationQuery.DictionaryLookup;
import linguaflow.lookup.application.ExplanationQuery.TextEntry;
import linguaflow.settings.application.GetLanguages;
import linguaflow.settings.application.GetLanguages.Languages;
import linguaflow.shared.domain.Language;
import linguaflow.vocabulary.domain.EntryType;
import linguaflow.vocabulary.domain.MasteryStatus;
import linguaflow.vocabulary.domain.VocabularyBook;
import linguaflow.vocabulary.domain.VocabularyCandidate;
import linguaflow.vocabulary.domain.VocabularyEntry;

/**
 * 加入單字或片語；內容已在單字庫時不改變任何資料。翻譯與原形由服務依辭典與目前的母語決定（R-06、R-19），
 * 怎麼建立項目由單字庫決定。
 */
@Service
public class AddVocabularyEntry {

    /** 要加入的內容。 */
    public record Command(String text, EntryType type, String language, MasteryStatus status,
            String exampleOriginal, OffsetDateTime now) {
    }

    /**
     * 加入的結果；{@code created} 為 false 表示已在單字庫。{@code addedTodayCount} 是這次新增之後，這種語言當天
     * 加入、仍是記憶中的個數，沒有新增時為 0。
     */
    public record Result(VocabularyEntry entry, boolean created, int addedTodayCount) {
    }

    private final VocabularyBook book;
    private final GetLanguages getLanguages;
    private final ExplanationQuery explanationQuery;

    public AddVocabularyEntry(VocabularyBook book, GetLanguages getLanguages, ExplanationQuery explanationQuery) {
        this.book = book;
        this.getLanguages = getLanguages;
        this.explanationQuery = explanationQuery;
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
        Languages languages = getLanguages.execute();
        Language nativeLanguage = languages.nativeLanguage().orElse(null);
        VocabularyCandidate candidate = candidateOf(command, Language.of(command.language()), nativeLanguage);
        String unavailable = book.addUnavailableReason(candidate, languages.learningLanguage().orElse(null));
        if (unavailable != null) {
            throw new NotLearningLanguageException(unavailable);
        }
        VocabularyBook.Added added = book.add(candidate, command.status(), nativeLanguage, command.now());
        int addedToday = added.created() ? book.countAddedToday(added.entry().language(), command.now()) : 0;
        return new Result(added.entry(), added.created(), addedToday);
    }

    /** 要加入的內容，連同辭典對它的翻譯、詞條寫法、原形與讀音。 */
    private VocabularyCandidate candidateOf(Command command, Language language, Language nativeLanguage) {
        String text = command.text();
        String primary = language.primary();
        String headword = explanationQuery.entryOf(text, primary).map(TextEntry::headword).orElse(null);
        Optional<DictionaryLookup> found = Optional.empty();
        String reading = null;
        if (nativeLanguage != null) {
            found = Optional.of(explanationQuery.lookUp(text, command.type().value(), primary, nativeLanguage.tag()))
                    .filter(lookup -> "found".equals(lookup.result()));
            reading = explanationQuery.entryOf(text, primary, nativeLanguage.tag()).map(TextEntry::reading)
                    .orElse(null);
        }
        return new VocabularyCandidate(text, command.type(), command.exampleOriginal(), language,
                found.map(DictionaryLookup::translationToSave).orElse(null), headword,
                found.map(DictionaryLookup::lemma).orElse(null), reading);
    }
}
