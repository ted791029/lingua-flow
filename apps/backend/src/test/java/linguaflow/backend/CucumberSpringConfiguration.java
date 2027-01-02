package linguaflow.backend;

import io.cucumber.spring.CucumberContextConfiguration;
import linguaflow.LinguaFlowApplication;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver;
import linguaflow.backend.drivers.modules.學習時間.StudyTimeDriver;
import linguaflow.backend.drivers.modules.查詢解釋.AiExplanationDriver;
import linguaflow.backend.drivers.modules.查詢解釋.DictionaryDriver;
import linguaflow.backend.drivers.modules.詞彙量.VocabularyCountsDriver;
import linguaflow.backend.drivers.modules.服務.AccessDriver;
import linguaflow.backend.drivers.modules.設定.SettingsDriver;
import linguaflow.backend.drivers.shared.ApiDriver;
import linguaflow.backend.drivers.shared.FakeClaudeConfiguration;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;

@CucumberContextConfiguration
@SpringBootTest(classes = LinguaFlowApplication.class, webEnvironment = WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Import({FakeClaudeConfiguration.class, ApiDriver.class, TestDatabaseDriver.class, SettingsDriver.class,
        VocabularyDriver.class, DictionaryDriver.class, AiExplanationDriver.class,
        StudyTimeDriver.class, VocabularyCountsDriver.class, AccessDriver.class,
        linguaflow.backend.drivers.modules.服務.DictionaryImportDriver.class,
        linguaflow.backend.drivers.modules.跟讀句數.ShadowingDriver.class,
        linguaflow.backend.drivers.modules.介面語言.InterfaceTextDriver.class,
        linguaflow.backend.drivers.modules.介面語言.TranslationImportDriver.class,
        linguaflow.backend.drivers.modules.介面語言.ProductUpdateDriver.class,
        linguaflow.backend.drivers.shared.PeriodViews.class,
        linguaflow.backend.drivers.shared.TestClock.class,
        linguaflow.backend.drivers.modules.複習.ReviewDriver.class,
        linguaflow.backend.drivers.modules.標音.TranscriptionDriver.class})
public class CucumberSpringConfiguration {
}
