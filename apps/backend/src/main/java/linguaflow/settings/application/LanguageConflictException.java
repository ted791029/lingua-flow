package linguaflow.settings.application;

/** 母語與當前學習語言是同一種語言，設定未更改。 */
public class LanguageConflictException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    public LanguageConflictException(String message) {
        super(message);
    }
}
