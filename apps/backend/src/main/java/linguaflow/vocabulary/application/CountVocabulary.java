package linguaflow.vocabulary.application;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.settings.application.GetLanguages;
import linguaflow.vocabulary.application.port.VocabularyQuery;
import linguaflow.vocabulary.application.port.VocabularyQuery.Counts;

/** 當前學習語言的詞彙量；尚未選擇學習語言時三個數量都是 0。 */
@Service
public class CountVocabulary {

    /** 詞彙量與它所屬的語言（尚未選擇學習語言時為 null）。 */
    public record VocabularyCounts(String language, Counts counts) {
    }

    private final VocabularyQuery query;
    private final GetLanguages getLanguages;

    public CountVocabulary(VocabularyQuery query, GetLanguages getLanguages) {
        this.query = query;
        this.getLanguages = getLanguages;
    }

    @Transactional(readOnly = true)
    public VocabularyCounts execute() {
        return getLanguages.execute().learningLanguage()
                .map(language -> new VocabularyCounts(language.primary(), query.counts(language.primary())))
                .orElse(new VocabularyCounts(null, new Counts(0, 0, 0)));
    }
}
