package linguaflow.lookup.application;

/** AI 解釋失敗：外部服務失敗、逾時、拒絕回答、沒有文字內容或尚未設定憑證。 */
public class AiExplanationFailedException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    public AiExplanationFailedException(String message, Throwable cause) {
        super(message, cause);
    }

    public AiExplanationFailedException(String message) {
        super(message);
    }
}
