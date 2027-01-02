package linguaflow.vocabulary.application.review;

import java.time.OffsetDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.lookup.application.Transcriptions;
import linguaflow.settings.application.GetLanguages;
import linguaflow.shared.domain.Language;
import linguaflow.vocabulary.domain.review.ReviewCard;
import linguaflow.vocabulary.domain.review.ReviewDeck;
import linguaflow.vocabulary.domain.review.ReviewStatus;

/** 當前學習語言的下一張卡片與張數；尚未選擇學習語言時沒有卡片。 */
@Service
public class GetNextReviewCard {

    /**
     * {@code language} 為當前學習語言的主語言子標籤，尚未選擇時為 null；沒有卡片時 {@code nextCard} 為 null。
     * {@code transcription} 是卡片上的文字的標音，沒有卡片或沒有標音時為 null。
     */
    public record Result(String language, ReviewStatus status, ReviewCard nextCard,
            Transcriptions.Found transcription) {
    }

    private final ReviewDeck deck;
    private final GetLanguages getLanguages;

    private final Transcriptions transcriptions;

    public GetNextReviewCard(ReviewDeck deck, GetLanguages getLanguages, Transcriptions transcriptions) {
        this.transcriptions = transcriptions;
        this.deck = deck;
        this.getLanguages = getLanguages;
    }

    @Transactional(readOnly = true)
    public Result execute(OffsetDateTime now) {
        Language language = getLanguages.execute().learningLanguage().orElse(null);
        if (language == null) {
            return new Result(null, ReviewStatus.EMPTY, null, null);
        }
        ReviewCard card = deck.nextCard(language, now);
        return new Result(language.primary(), deck.status(language, now), card,
                transcriptionOf(card, transcriptions));
    }

    /** 卡片上的文字本身的標音；沒有卡片或沒有標音時為 null。 */
    static Transcriptions.Found transcriptionOf(ReviewCard card, Transcriptions transcriptions) {
        return card == null ? null
                : transcriptions.lookUp(card.getEntry().text(), card.getEntry().language()).orElse(null);
    }
}
