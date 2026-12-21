package linguaflow.vocabulary.application;

/** 單字庫項目已不存在。 */
public class EntryNotFoundException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    public EntryNotFoundException(long id) {
        super("單字庫沒有識別為 " + id + " 的項目");
    }
}
