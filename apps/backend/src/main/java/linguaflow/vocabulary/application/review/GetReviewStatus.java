package linguaflow.vocabulary.application.review;

import java.time.OffsetDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.settings.application.GetLanguages;
import linguaflow.shared.domain.Language;
import linguaflow.vocabulary.domain.review.ReviewDeck;
import linguaflow.vocabulary.domain.review.ReviewStatus;

/** 當前學習語言的複習張數。 */
@Service
public class GetReviewStatus {

    /** {@code language} 為當前學習語言的主語言子標籤，尚未選擇時為 null。 */
    public record Result(String language, ReviewStatus status) {
    }

    private final ReviewDeck deck;
    private final GetLanguages getLanguages;

    public GetReviewStatus(ReviewDeck deck, GetLanguages getLanguages) {
        this.deck = deck;
        this.getLanguages = getLanguages;
    }

    @Transactional(readOnly = true)
    public Result execute(OffsetDateTime now) {
        Language language = getLanguages.execute().learningLanguage().orElse(null);
        return language == null
                ? new Result(null, ReviewStatus.EMPTY)
                : new Result(language.primary(), deck.status(language, now));
    }
}
