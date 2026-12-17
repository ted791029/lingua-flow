package linguaflow.vocabulary.domain;

public enum VocabularyType {
    WORD("word"),
    PHRASE("phrase");

    private final String value;

    VocabularyType(String value) {
        this.value = value;
    }

    public String value() {
        return value;
    }

    public static VocabularyType parse(String value) {
        for (VocabularyType type : values()) {
            if (type.value.equals(value)) {
                return type;
            }
        }
        throw new IllegalArgumentException("不是單字庫的類型：" + value);
    }
}
