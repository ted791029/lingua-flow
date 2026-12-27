package linguaflow.vocabulary.domain.review;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

import linguaflow.shared.domain.Language;
import linguaflow.vocabulary.domain.MasteryStatus;
import linguaflow.vocabulary.domain.MemorizingProgress;
import linguaflow.vocabulary.domain.VocabularyBook;
import linguaflow.vocabulary.domain.VocabularyEntry;
import linguaflow.vocabulary.domain.VocabularyEntryRepository;

/**
 * 複習：決定下一張卡片、張數與怎麼保存一次選擇（20261225-153844/R-02、R-03）。整個服務只有一個。
 * 時刻一律由呼叫者帶入使用者電腦的值，不讀取伺服器的時鐘與時區（20261225-153844/R-01）。
 */
public class ReviewDeck implements MemorizingProgress {

    private final VocabularyBook book;
    private final VocabularyEntryRepository entries;
    private final ReviewProgressRepository progressRepository;

    public ReviewDeck(VocabularyBook book, VocabularyEntryRepository entries,
            ReviewProgressRepository progressRepository) {
        this.book = book;
        this.entries = entries;
        this.progressRepository = progressRepository;
    }

    /** 下一張卡片；沒有可複習的卡片時為 null。 */
    public ReviewCard nextCard(Language language, OffsetDateTime now) {
        return next(candidates(language), now);
    }

    public ReviewStatus status(Language language, OffsetDateTime now) {
        return count(candidates(language), now);
    }

    /**
     * 保存一次選擇。必須在交易中呼叫：先鎖定單字庫項目再讀進度，同一張卡片的選擇、切換狀態與刪除依序執行。
     *
     * @param language 目前的學習語言，決定回傳的下一張卡片與張數；尚未選擇時為 null
     */
    public ReviewOutcome answer(ReviewAnswer answer, Language language, OffsetDateTime now) {
        VocabularyEntry entry = entries.findByIdForUpdate(answer.entryId()).orElse(null);
        if (entry == null || entry.getMasteryStatus() != MasteryStatus.LEARNING) {
            return outcome(null, language, now);
        }
        ReviewProgress progress = progressRepository.findByEntryId(entry.id()).orElse(null);
        if (progress != null && progress.isRepeat(answer)) {
            return outcome(progress, language, now);
        }
        // 沒有進度的是新卡：次數不是 0 表示取得卡片之後進度已清除
        if (progress == null ? answer.getAnswerCount() != 0 : progress.isOutdated(answer)) {
            return outcome(null, language, now);
        }
        if (progress == null) {
            progress = ReviewProgress.startFor(entry.id(), answer);
        }
        progress.record(answer);
        progressRepository.save(progress);
        return outcome(progress, language, now);
    }

    /** 刪除進度，切回「記憶中」時就是新卡（20261225-153844/FR-014）。 */
    @Override
    public void clear(VocabularyEntry entry) {
        progressRepository.deleteByEntryId(entry.id());
    }

    /** {@code counted} 是這次計入（或先前已計入）的進度；沒有計入時為 null。 */
    private ReviewOutcome outcome(ReviewProgress counted, Language language, OffsetDateTime now) {
        List<ReviewCard> candidates = language == null ? List.of() : candidates(language);
        return new ReviewOutcome(counted != null, counted == null ? null : counted.streak(),
                counted != null && counted.isWorthMastering(), count(candidates, now), next(candidates, now));
    }

    /** 這種語言「記憶中」的項目與它們的進度，依加入順序。 */
    private List<ReviewCard> candidates(Language language) {
        List<VocabularyEntry> memorizing = book.memorizingEntries(language.primary());
        Map<Long, ReviewProgress> progress =
                progressRepository.findByEntryIds(memorizing.stream().map(VocabularyEntry::id).toList());
        List<ReviewCard> cards = new ArrayList<>(memorizing.size());
        for (VocabularyEntry entry : memorizing) {
            cards.add(new ReviewCard(entry, progress.get(entry.id())));
        }
        return cards;
    }

    private ReviewStatus count(List<ReviewCard> candidates, OffsetDateTime now) {
        LocalDate today = now.toLocalDate();
        int due = 0;
        int fresh = 0;
        for (ReviewCard card : candidates) {
            ReviewProgress progress = card.progress();
            if (progress == null) {
                fresh++;
            } else if (progress.isForgotten() || progress.isDue(today)) {
                due++;
            }
        }
        return new ReviewStatus(due, fresh, !candidates.isEmpty());
    }

    /**
     * 依序取第一張：忘記滿等待時間的（最早忘記的在前）、到期的（到期日最早的在前）、新卡、還在等待的
     * （20261225-153844/FR-006、FR-007）。排序是穩定的，同序時維持加入順序。
     */
    private ReviewCard next(List<ReviewCard> candidates, OffsetDateTime now) {
        LocalDate today = now.toLocalDate();
        Comparator<ReviewCard> byForgottenAt = Comparator.comparing(card -> card.progress().getForgottenAt());
        return candidates.stream()
                .filter(card -> !card.isNew() && card.progress().isForgotten() && !card.progress().isWaiting(now))
                .min(byForgottenAt)
                .or(() -> candidates.stream()
                        .filter(card -> !card.isNew() && !card.progress().isForgotten()
                                && card.progress().isDue(today))
                        .min(Comparator.comparing(card -> card.progress().getDueDate())))
                .or(() -> candidates.stream().filter(ReviewCard::isNew).findFirst())
                .or(() -> candidates.stream()
                        .filter(card -> !card.isNew() && card.progress().isWaiting(now))
                        .min(byForgottenAt))
                .orElse(null);
    }
}
