package linguaflow.database.modules.介面語言;

import java.sql.SQLException;

import io.cucumber.java.en.When;
import linguaflow.database.drivers.modules.介面語言.InterfaceTextTableDriver;

public class 內建翻譯版本紀錄資料表 {

    private final InterfaceTextTableDriver interfaceTexts;

    public 內建翻譯版本紀錄資料表(InterfaceTextTableDriver interfaceTexts) {
        this.interfaceTexts = interfaceTexts;
    }

    @When("再寫入一筆內建翻譯的版本紀錄")
    public void 再寫入一筆內建翻譯的版本紀錄() throws SQLException {
        interfaceTexts.attemptSecondRelease();
    }
}
