package linguaflow.vocabulary.domain;

public enum EntryType {
    WORD("word"),
    PHRASE("phrase");

    private final String value;

    EntryType(String value) {
        this.value = value;
    }

    public String value() {
        return value;
    }

    public static EntryType parse(String value) {
        for (EntryType type : values()) {
            if (type.value.equals(value)) {
                return type;
            }
        }
        throw new IllegalArgumentException("不是單字庫的類型：" + value);
    }
}
