package linguaflow.vocabulary.domain.review;

/**
 * 保存一次選擇的結果與接著要顯示的內容。
 *
 * @param counted 這次選擇有沒有計入，重試已計入的也是 true
 * @param streak 計入後連續記得的次數；沒有計入時為 null
 * @param nextCard 下一張卡片；沒有可複習的卡片時為 null
 */
public record ReviewOutcome(boolean counted, Integer streak, boolean worthMastering, ReviewStatus status,
        ReviewCard nextCard) {

    public boolean isCounted() {
        return counted;
    }

    public boolean isWorthMastering() {
        return worthMastering;
    }
}
