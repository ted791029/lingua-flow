package linguaflow.vocabulary.application;

/** 要加入的語言不是當前學習語言，或尚未選擇學習語言。 */
public class NotLearningLanguageException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    public NotLearningLanguageException(String message) {
        super(message);
    }
}
