package linguaflow.lookup.application.port;

import linguaflow.lookup.application.AiExplanationFailedException;
import linguaflow.lookup.domain.AiExplanation;
import linguaflow.lookup.domain.ExplanationContext;

/** 外部的 AI 服務：依原句與前後的字幕句以母語解釋選取的內容。只有請 AI 解釋會把這些內容送出（NFR-011）。 */
public interface AiService {

    /**
     * @param context 選填的上下文，沒有時為 null
     * @throws AiExplanationFailedException 失敗、逾時、拒絕回答、沒有文字內容或尚未設定憑證
     */
    AiExplanation explain(String text, String sentence, ExplanationContext context, String language, String nativeLanguage);
}
