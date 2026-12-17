package linguaflow.vocabulary.domain;

public enum VocabularyStatus {
    MEMORIZING("memorizing"),
    MASTERED("mastered");

    private final String value;

    VocabularyStatus(String value) {
        this.value = value;
    }

    public String value() {
        return value;
    }

    public static VocabularyStatus parse(String value) {
        for (VocabularyStatus status : values()) {
            if (status.value.equals(value)) {
                return status;
            }
        }
        throw new IllegalArgumentException("不是單字庫的狀態：" + value);
    }
}
