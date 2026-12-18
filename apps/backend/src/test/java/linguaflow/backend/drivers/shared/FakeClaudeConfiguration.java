package linguaflow.backend.drivers.shared;

import java.io.IOException;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;

import linguaflow.support.FakeClaudeApi;

/** 啟動假的 Claude API，供後端測試把外部 AI 服務換成可控的替身；只在後端測試套件匯入。 */
@TestConfiguration
public class FakeClaudeConfiguration {

    @Bean(destroyMethod = "close")
    FakeClaudeApi fakeClaudeApi(@Value("${linguaflow.test.fake-claude-port}") int port) throws IOException {
        return new FakeClaudeApi(port);
    }
}
