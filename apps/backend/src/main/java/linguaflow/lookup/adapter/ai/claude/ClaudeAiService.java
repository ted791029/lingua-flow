package linguaflow.lookup.adapter.ai.claude;

import java.time.Duration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import com.anthropic.client.AnthropicClient;
import com.anthropic.client.okhttp.AnthropicOkHttpClient;
import com.anthropic.models.beta.messages.BetaMessage;
import com.anthropic.models.beta.messages.BetaOutputConfig;
import com.anthropic.models.beta.messages.MessageCreateParams;

import linguaflow.lookup.application.AiExplanationFailedException;
import linguaflow.lookup.application.port.AiService;
import linguaflow.lookup.domain.AiExplanation;
import linguaflow.lookup.domain.ExplanationContext;

/** 以官方 Java SDK 呼叫 Claude API 的 Messages（R-07）：不串流、不重試，逾時比前端短。 */
@Component
class ClaudeAiService implements AiService {

    private static final Logger LOG = LoggerFactory.getLogger(ClaudeAiService.class);
    private static final String FALLBACK_BETA = "server-side-fallback-2026-07-01";

    private final AnthropicClient client;
    private final String model;

    ClaudeAiService(
            @Value("${ANTHROPIC_API_KEY:}") String apiKey,
            @Value("${ANTHROPIC_BASE_URL:}") String baseUrl,
            @Value("${LINGUAFLOW_AI_MODEL:claude-opus-5-5}") String model) {
        this.model = model;
        if (apiKey.isBlank()) {
            this.client = null;
            return;
        }
        var builder = AnthropicOkHttpClient.builder()
                .apiKey(apiKey)
                .timeout(Duration.ofSeconds(14))
                .maxRetries(0);
        if (!baseUrl.isBlank()) {
            builder.baseUrl(baseUrl);
        }
        this.client = builder.build();
    }

    /** 上下文放在原句之前，標明只用來判斷意思（20261218-234241/R-02）。 */
    static String userMessage(String text, String sentence, ExplanationContext context, String language) {
        StringBuilder message = new StringBuilder();
        if (context != null) {
            message.append("以下是前後文，只用來判斷意思：\n");
            context.getSentences().forEach(line -> message.append(line).append('\n'));
            message.append('\n');
        }
        return message.append("選取的內容：").append(text)
                .append("\n字幕語言：").append(language)
                .append("\n原句：").append(sentence).toString();
    }

    @Override
    public AiExplanation explain(String text, String sentence, ExplanationContext context, String language,
            String nativeLanguage) {
        if (client == null) {
            throw new AiExplanationFailedException("尚未設定 ANTHROPIC_API_KEY");
        }
        try {
            MessageCreateParams params = MessageCreateParams.builder()
                    .model(model)
                    .maxTokens(16000)
                    .addBeta(FALLBACK_BETA)
                    .fallbacksDefault()
                    .outputConfig(BetaOutputConfig.builder().effort(BetaOutputConfig.Effort.LOW).build())
                    .system("你是語言學習助理。請以母語（語言標籤 " + nativeLanguage + "）說明使用者選取的字或片語"
                            + "在這句話中的意思、詞性與語氣，限制在 200 字內，只用純文字。")
                    .addUserMessage(userMessage(text, sentence, context, language))
                    .build();
            BetaMessage message = client.beta().messages().create(params);
            String explanation = message.content().stream()
                    .flatMap(block -> block.text().stream())
                    .map(com.anthropic.models.beta.messages.BetaTextBlock::text)
                    .reduce("", String::concat)
                    .strip();
            if (explanation.isEmpty()) {
                throw new AiExplanationFailedException("AI 沒有回覆文字內容");
            }
            return new AiExplanation(explanation);
        } catch (AiExplanationFailedException e) {
            throw e;
        } catch (RuntimeException e) {
            LOG.warn("AI 解釋失敗：{}", e.toString());
            throw new AiExplanationFailedException("AI 解釋失敗", e);
        }
    }
}
