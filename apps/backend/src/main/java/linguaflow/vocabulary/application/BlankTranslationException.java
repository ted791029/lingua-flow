package linguaflow.vocabulary.application;

/** 翻譯去除前後空白後是空白。 */
public class BlankTranslationException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    public BlankTranslationException() {
        super("翻譯不能是空白");
    }
}
