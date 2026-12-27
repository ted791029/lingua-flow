package linguaflow.vocabulary.application.review;

import java.time.OffsetDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.settings.application.GetLanguages;
import linguaflow.shared.domain.Language;
import linguaflow.vocabulary.domain.review.ReviewAnswer;
import linguaflow.vocabulary.domain.review.ReviewDeck;
import linguaflow.vocabulary.domain.review.ReviewOutcome;

/** 保存一次「忘記」或「記得」，並取得下一張卡片與張數（20261225-153844/FR-009）。 */
@Service
public class SubmitReviewAnswer {

    /** {@code language} 為當前學習語言的主語言子標籤，尚未選擇時為 null。 */
    public record Result(String language, ReviewOutcome outcome) {
    }

    private final ReviewDeck deck;
    private final GetLanguages getLanguages;

    public SubmitReviewAnswer(ReviewDeck deck, GetLanguages getLanguages) {
        this.deck = deck;
        this.getLanguages = getLanguages;
    }

    /**
     * 一次選擇一個交易。隔離等級用 READ COMMITTED：等到另一個分頁放開單字庫項目的鎖之後，
     * 必須讀到它剛寫入的進度，不能沿用等待之前的快照（20261225-153844/R-02）。
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Result execute(ReviewAnswer answer, OffsetDateTime now) {
        Language language = getLanguages.execute().learningLanguage().orElse(null);
        return new Result(language == null ? null : language.primary(), deck.answer(answer, language, now));
    }
}
