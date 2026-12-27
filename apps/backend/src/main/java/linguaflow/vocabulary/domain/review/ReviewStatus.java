package linguaflow.vocabulary.domain.review;

/** 一種語言的複習張數；到期的包含按過「忘記」而還沒記得的，新卡另計。 */
public record ReviewStatus(int dueCount, int newCount, boolean hasMemorizingEntries) {

    /** 尚未選擇學習語言時沒有任何卡片。 */
    public static final ReviewStatus EMPTY = new ReviewStatus(0, 0, false);

    public int getDueCount() {
        return dueCount;
    }

    public int getNewCount() {
        return newCount;
    }
}
