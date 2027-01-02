package linguaflow.vocabulary.adapter.review;

import java.util.UUID;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import linguaflow.lookup.application.Transcriptions;
import linguaflow.vocabulary.adapter.EntryDetailResponse;
import linguaflow.vocabulary.adapter.RequestTime;
import linguaflow.vocabulary.application.review.GetNextReviewCard;
import linguaflow.vocabulary.application.review.GetReviewStatus;
import linguaflow.vocabulary.application.review.SubmitReviewAnswer;
import linguaflow.vocabulary.domain.review.ReviewAnswer;
import linguaflow.vocabulary.domain.review.ReviewCard;
import linguaflow.vocabulary.domain.review.ReviewOutcome;
import linguaflow.vocabulary.domain.review.ReviewStatus;

/** 複習的三個 API（contracts/paths/複習）。 */
@RestController
@RequestMapping("/api/review")
class ReviewController {

    record AnswerRequest(UUID id, Long entryId, Boolean remembered, Integer answerCount, String answeredAt,
            String now) {
    }

    record StatusResponse(String language, int dueCount, int newCount, boolean hasMemorizingEntries) {

        static StatusResponse of(String language, ReviewStatus status) {
            return new StatusResponse(language, status.getDueCount(), status.getNewCount(),
                    status.hasMemorizingEntries());
        }
    }

    record CardResponse(EntryDetailResponse entry, Transcriptions.Found transcription, int answerCount) {

        static CardResponse of(ReviewCard card, Transcriptions.Found transcription) {
            return card == null ? null : new CardResponse(EntryDetailResponse.of(card.getEntry()), transcription,
                    card.getAnswerCount());
        }
    }

    record NextResponse(StatusResponse status, CardResponse nextCard) {
    }

    record OutcomeResponse(boolean counted, Integer streak, boolean worthMastering, StatusResponse status,
            CardResponse nextCard) {
    }

    private final GetNextReviewCard getNextReviewCard;
    private final GetReviewStatus getReviewStatus;
    private final SubmitReviewAnswer submitReviewAnswer;

    ReviewController(GetNextReviewCard getNextReviewCard, GetReviewStatus getReviewStatus,
            SubmitReviewAnswer submitReviewAnswer) {
        this.getNextReviewCard = getNextReviewCard;
        this.getReviewStatus = getReviewStatus;
        this.submitReviewAnswer = submitReviewAnswer;
    }

    @GetMapping
    NextResponse next(@RequestParam String now) {
        var result = getNextReviewCard.execute(RequestTime.parse(now));
        return new NextResponse(StatusResponse.of(result.language(), result.status()),
                CardResponse.of(result.nextCard(), result.transcription()));
    }

    @GetMapping("/status")
    StatusResponse status(@RequestParam String now) {
        var result = getReviewStatus.execute(RequestTime.parse(now));
        return StatusResponse.of(result.language(), result.status());
    }

    @PostMapping("/answers")
    OutcomeResponse answer(@RequestBody AnswerRequest request) {
        if (request.id() == null || request.entryId() == null || request.remembered() == null
                || request.answerCount() == null) {
            throw new IllegalArgumentException("缺少這次選擇的內容");
        }
        ReviewAnswer answer = new ReviewAnswer(request.id(), request.entryId(), request.remembered(),
                request.answerCount(), RequestTime.parse(request.answeredAt()));
        var result = submitReviewAnswer.execute(answer, RequestTime.parse(request.now()));
        ReviewOutcome outcome = result.outcome();
        return new OutcomeResponse(outcome.isCounted(), outcome.streak(), outcome.isWorthMastering(),
                StatusResponse.of(result.language(), outcome.status()), CardResponse.of(outcome.nextCard(), result.transcription()));
    }
}
