package linguaflow.vocabulary.domain;

public enum MasteryStatus {
    LEARNING("memorizing"),
    MASTERED("mastered");

    private final String value;

    MasteryStatus(String value) {
        this.value = value;
    }

    public String value() {
        return value;
    }

    public static MasteryStatus parse(String value) {
        for (MasteryStatus status : values()) {
            if (status.value.equals(value)) {
                return status;
            }
        }
        throw new IllegalArgumentException("不是單字庫的狀態：" + value);
    }
}
