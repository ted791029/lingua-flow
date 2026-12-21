package linguaflow.backend;

import static io.cucumber.junit.platform.engine.Constants.GLUE_PROPERTY_NAME;

import org.junit.platform.suite.api.ConfigurationParameter;
import org.junit.platform.suite.api.IncludeEngines;
import org.junit.platform.suite.api.SelectDirectories;
import org.junit.platform.suite.api.Suite;

@Suite
@IncludeEngines("cucumber")
@SelectDirectories("../../specs/truth/features/backend")
@ConfigurationParameter(key = GLUE_PROPERTY_NAME, value = "linguaflow.backend")
public class RunBackendFeaturesTest {
}
