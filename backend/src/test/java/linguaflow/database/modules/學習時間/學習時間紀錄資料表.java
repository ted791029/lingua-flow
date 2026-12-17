package linguaflow.database.modules.學習時間;

import java.sql.SQLException;

import io.cucumber.java.en.When;
import linguaflow.database.drivers.modules.學習時間.StudyTimeTableDriver;

public class 學習時間紀錄資料表 {

    private final StudyTimeTableDriver studyTime;

    public 學習時間紀錄資料表(StudyTimeTableDriver studyTime) {
        this.studyTime = studyTime;
    }

    @When("再寫入學習時間紀錄 {string}")
    public void 再寫入學習時間紀錄(String 紀錄) throws SQLException {
        studyTime.attemptDuplicate(紀錄);
    }
}
