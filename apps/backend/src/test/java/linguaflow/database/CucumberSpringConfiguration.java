package linguaflow.database;

import io.cucumber.spring.CucumberContextConfiguration;
import linguaflow.LinguaFlowApplication;
import linguaflow.database.drivers.modules.單字庫.VocabularyTableDriver;
import linguaflow.database.drivers.modules.學習時間.StudyTimeTableDriver;
import linguaflow.database.drivers.shared.DatabaseDriver;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;

@CucumberContextConfiguration
@SpringBootTest(classes = LinguaFlowApplication.class, webEnvironment = WebEnvironment.NONE)
@ActiveProfiles("test")
@Import({DatabaseDriver.class, VocabularyTableDriver.class, StudyTimeTableDriver.class,
        linguaflow.database.drivers.modules.跟讀句數.ShadowingTableDriver.class,
        linguaflow.database.drivers.modules.介面語言.InterfaceTextTableDriver.class,
        linguaflow.database.drivers.modules.複習.ReviewTableDriver.class,
        linguaflow.database.drivers.modules.發音.VoiceChoiceTableDriver.class})
public class CucumberSpringConfiguration {
}
