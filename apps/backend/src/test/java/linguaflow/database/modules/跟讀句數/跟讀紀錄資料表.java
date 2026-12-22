package linguaflow.database.modules.跟讀句數;

import java.sql.SQLException;

import io.cucumber.java.en.When;
import linguaflow.database.drivers.modules.跟讀句數.ShadowingTableDriver;

public class 跟讀紀錄資料表 {

    private final ShadowingTableDriver shadowing;

    public 跟讀紀錄資料表(ShadowingTableDriver shadowing) {
        this.shadowing = shadowing;
    }

    @When("再寫入跟讀紀錄 {string}")
    public void 再寫入跟讀紀錄(String 紀錄) throws SQLException {
        shadowing.attemptDuplicate(紀錄);
    }
}
