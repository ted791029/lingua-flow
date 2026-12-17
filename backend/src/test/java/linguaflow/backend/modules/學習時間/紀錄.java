package linguaflow.backend.modules.學習時間;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;

import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import linguaflow.backend.drivers.modules.學習時間.StudyTimeDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;

public class 紀錄 {

    private final StudyTimeDriver studyTime;
    private final TestDatabaseDriver database;

    public 紀錄(StudyTimeDriver studyTime, TestDatabaseDriver database) {
        this.studyTime = studyTime;
        this.database = database;
    }

    @Given("插件送出下列學習時間紀錄：")
    public void 插件送出下列學習時間紀錄(DataTable table) {
        studyTime.submit(table.asMaps());
    }

    @When("插件重送紀錄 {string}")
    public void 插件重送紀錄(String 紀錄) {
        studyTime.resend(紀錄);
    }

    @Then("系統回覆已收下紀錄 {string}，且只計入一次")
    public void 系統回覆已收下紀錄且只計入一次(String 紀錄) {
        Map<String, Object> record = studyTime.record(紀錄);
        UUID id = UUID.fromString((String) record.get("id"));
        ApiResponse response = studyTime.last();
        // 回應斷言
        assertThat(response.status()).as("回應狀態（本文：%s）", response.body()).isEqualTo(200);
        var receipts = response.json().path("receipts");
        assertThat(receipts.size()).as("receipts 筆數").isEqualTo(1);
        assertThat(receipts.get(0).path("id").asText()).as("receipt id").isEqualTo(id.toString());
        assertThat(receipts.get(0).path("accepted").asBoolean(false)).as("accepted").isTrue();
        // 查證斷言：資料庫恰有一列
        assertThat(database.freshStudyRecordCount(id)).as("study_time_records 中該識別碼的列數").isEqualTo(1);
        // 再讀確認：該日的學習時間等於該紀錄的長度，沒有重複加總
        ApiResponse summary = studyTime.read(LocalDate.parse((String) record.get("localDate")));
        assertThat(summary.status()).as("再讀的回應狀態（本文：%s）", summary.body()).isEqualTo(200);
        assertThat(summary.json().path("durationMs").asLong(-1)).as("再讀的 durationMs").isEqualTo(((Number) record.get("durationMs")).longValue());
    }
}
