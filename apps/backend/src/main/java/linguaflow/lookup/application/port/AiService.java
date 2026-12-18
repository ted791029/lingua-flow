package linguaflow.lookup.application.port;

import linguaflow.lookup.application.AiExplanationFailedException;

/** 外部的 AI 服務：依原句以母語解釋選取的內容。只有請 AI 解釋會把這四項內容送出（NFR-011）。 */
public interface AiService {

    /** @throws AiExplanationFailedException 失敗、逾時、拒絕回答、沒有文字內容或尚未設定憑證 */
    String explain(String text, String sentence, String language, String nativeLanguage);
}
