package linguaflow.vocabulary.domain.review;

import linguaflow.vocabulary.domain.VocabularyEntry;

/** 一張複習卡片：單字庫項目與它目前的進度（沒有進度就是新卡）。 */
public final class ReviewCard {

    private final VocabularyEntry entry;
    private final ReviewProgress progress;

    ReviewCard(VocabularyEntry entry, ReviewProgress progress) {
        this.entry = entry;
        this.progress = progress;
    }

    ReviewProgress progress() {
        return progress;
    }

    public VocabularyEntry getEntry() {
        return entry;
    }

    /** 取得這張卡片時已經選擇過的次數，新卡為 0。 */
    public int getAnswerCount() {
        return progress == null ? 0 : progress.answerCount();
    }

    public boolean isNew() {
        return progress == null;
    }
}
