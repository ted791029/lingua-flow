package linguaflow.backend.modules.跟讀句數;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;

import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import linguaflow.backend.drivers.modules.跟讀句數.ShadowingDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;

public class 紀錄 {

    private final ShadowingDriver shadowing;
    private final TestDatabaseDriver database;

    public 紀錄(ShadowingDriver shadowing, TestDatabaseDriver database) {
        this.shadowing = shadowing;
        this.database = database;
    }

    @Given("插件送出下列跟讀紀錄：")
    public void 插件送出下列跟讀紀錄(DataTable table) {
        shadowing.submit(table.asMaps());
    }

    @When("插件重送跟讀紀錄 {string}")
    public void 插件重送跟讀紀錄(String 紀錄) {
        shadowing.resend(紀錄);
    }

    @Then("系統回覆已收下跟讀紀錄 {string}，且只計入一次")
    public void 系統回覆已收下跟讀紀錄且只計入一次(String 紀錄) {
        Map<String, Object> record = shadowing.record(紀錄);
        UUID id = UUID.fromString((String) record.get("id"));
        // 回應斷言：重送的回應（resend 保存的最近一次回應）
        ApiResponse response = shadowing.lastResend();
        assertThat(response.status()).as("回應狀態（本文：%s）", response.body()).isEqualTo(200);
        var receipts = response.json().path("receipts");
        assertThat(receipts.size()).as("receipts 筆數").isEqualTo(1);
        assertThat(receipts.get(0).path("id").asText()).as("receipt id").isEqualTo(id.toString());
        assertThat(receipts.get(0).path("accepted").asBoolean(false)).as("accepted").isTrue();
        // 查證斷言：資料庫恰有一列
        assertThat(database.freshShadowingRecordCount(id)).as("shadowing_records 中該識別碼的列數").isEqualTo(1);
        // 再讀確認：當天的跟讀句數等於送出過的不同識別碼數，重送沒有多算
        ApiResponse summary = shadowing.read(LocalDate.parse((String) record.get("localDate")));
        assertThat(summary.status()).as("再讀的回應狀態（本文：%s）", summary.body()).isEqualTo(200);
        assertThat(summary.json().path("count").asLong(-1)).as("再讀的 count").isEqualTo(shadowing.distinctSent(record));
    }
}
