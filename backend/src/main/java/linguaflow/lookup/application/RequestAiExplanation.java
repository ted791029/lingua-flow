package linguaflow.lookup.application;

import org.springframework.stereotype.Service;

import linguaflow.lookup.application.port.AiService;

@Service
public class RequestAiExplanation {

    private final AiService aiService;

    public RequestAiExplanation(AiService aiService) {
        this.aiService = aiService;
    }

    /**
     * @throws IllegalArgumentException 任何一項內容是空白
     * @throws AiExplanationFailedException AI 服務失敗
     */
    public String execute(String text, String sentence, String language, String nativeLanguage) {
        for (String value : new String[] {text, sentence, language, nativeLanguage}) {
            if (value == null || value.isBlank()) {
                throw new IllegalArgumentException("請 AI 解釋的內容不能是空白");
            }
        }
        return aiService.explain(text, sentence, language, nativeLanguage);
    }
}
