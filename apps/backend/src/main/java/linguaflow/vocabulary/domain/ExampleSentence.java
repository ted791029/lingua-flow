package linguaflow.vocabulary.domain;

import java.time.LocalDateTime;

/** 單字庫項目的例句，只存原文；識別由小到大為加入順序，尚未保存時為 null；加入時間在保存時記下。 */
public record ExampleSentence(Long id, String original, LocalDateTime addedAt) {

    public ExampleSentence(Long id, String original) {
        this(id, original, null);
    }

    public String getText() {
        return original;
    }

    /** 加入的時間；尚未保存時為 null。 */
    public LocalDateTime getAddedAt() {
        return addedAt;
    }
}
