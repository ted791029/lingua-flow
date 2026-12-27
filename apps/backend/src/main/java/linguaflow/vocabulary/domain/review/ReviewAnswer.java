package linguaflow.vocabulary.domain.review;

import java.time.OffsetDateTime;
import java.util.Objects;
import java.util.UUID;

/**
 * 對一張卡片的一次「忘記」或「記得」（20261225-153844/R-02）。
 *
 * @param id 這次選擇的識別碼，重試時不變
 * @param entryId 卡片的單字庫項目
 * @param answerCount 取得卡片時已選擇過的次數
 * @param answeredAt 按下當時使用者電腦的時刻，含當地日期
 */
public record ReviewAnswer(UUID id, long entryId, boolean remembered, int answerCount, OffsetDateTime answeredAt) {

    public ReviewAnswer {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(answeredAt, "answeredAt");
        if (answerCount < 0) {
            throw new IllegalArgumentException("選擇次數不能是負數");
        }
    }

    public UUID getId() {
        return id;
    }

    public boolean isRemembered() {
        return remembered;
    }

    public int getAnswerCount() {
        return answerCount;
    }

    public OffsetDateTime getAnsweredAt() {
        return answeredAt;
    }
}
