package linguaflow.database;

import static io.cucumber.junit.platform.engine.Constants.GLUE_PROPERTY_NAME;

import org.junit.platform.suite.api.ConfigurationParameter;
import org.junit.platform.suite.api.IncludeEngines;
import org.junit.platform.suite.api.SelectDirectories;
import org.junit.platform.suite.api.Suite;

@Suite
@IncludeEngines("cucumber")
@SelectDirectories("../../specs/truth/features/database")
@ConfigurationParameter(key = GLUE_PROPERTY_NAME, value = "linguaflow.database")
public class RunDatabaseFeaturesTest {
}
