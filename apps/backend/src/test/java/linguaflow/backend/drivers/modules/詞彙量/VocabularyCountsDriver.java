package linguaflow.backend.drivers.modules.詞彙量;

import org.springframework.boot.test.context.TestComponent;

import io.cucumber.spring.ScenarioScope;
import linguaflow.backend.drivers.shared.ApiDriver;
import linguaflow.backend.drivers.shared.ApiResponse;

/** 詞彙量模組的 API 呼叫，並保存最近一次查看的回應。 */
@TestComponent
@ScenarioScope
public class VocabularyCountsDriver {

    private final ApiDriver api;
    private ApiResponse last;

    public VocabularyCountsDriver(ApiDriver api) {
        this.api = api;
    }

    public void view() {
        last = api.get("/api/vocabulary-counts");
    }

    public ApiResponse last() {
        if (last == null) {
            throw new IllegalStateException("本情境尚未查看詞彙量");
        }
        return last;
    }
}
