package linguaflow.vocabulary.application;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.settings.application.GetLanguages;
import linguaflow.vocabulary.domain.VocabularyBook;
import linguaflow.vocabulary.domain.VocabularySize;

/** 當前學習語言的詞彙量；尚未選擇學習語言時三個數量都是 0。 */
@Service
public class CountVocabulary {

    /** 詞彙量與它所屬的語言（尚未選擇學習語言時為 null）。 */
    public record VocabularyCounts(String language, VocabularySize counts) {
    }

    private final VocabularyBook book;
    private final GetLanguages getLanguages;

    public CountVocabulary(VocabularyBook book, GetLanguages getLanguages) {
        this.book = book;
        this.getLanguages = getLanguages;
    }

    @Transactional(readOnly = true)
    public VocabularyCounts execute() {
        return getLanguages.execute().learningLanguage()
                .map(language -> new VocabularyCounts(language.primary(), book.size(language.primary())))
                .orElse(new VocabularyCounts(null, new VocabularySize(0, 0, 0)));
    }
}
