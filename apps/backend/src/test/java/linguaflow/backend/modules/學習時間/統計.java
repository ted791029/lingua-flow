package linguaflow.backend.modules.學習時間;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;

import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import linguaflow.backend.drivers.modules.學習時間.StudyTimeDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.LanguageTags;
import linguaflow.backend.drivers.shared.PeriodViews;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;

public class 統計 {

    private final StudyTimeDriver studyTime;
    private final TestDatabaseDriver database;

    private final PeriodViews periodViews;

    public 統計(StudyTimeDriver studyTime, TestDatabaseDriver database, PeriodViews periodViews) {
        this.periodViews = periodViews;
        this.studyTime = studyTime;
        this.database = database;
    }

    @When("查看 {string} 的學習時間")
    public void 查看的學習時間(String 統計期間) {
        studyTime.view(統計期間);
    }

    @When("查看前一個期間")
    public void 查看前一個期間() {
        periodViews.viewPrevious();
    }

    @Then("總學習時數為 {string}")
    public void 總學習時數為(String 時間) {
        long expected = StudyTimeDriver.durationMs(時間);
        ApiResponse response = studyTime.last();
        // 回應斷言：不得先四捨五入再比較
        assertThat(response.status()).as("回應狀態（本文：%s）", response.body()).isEqualTo(200);
        assertThat(response.json().path("totalDurationMs").asLong(-1)).as("totalDurationMs").isEqualTo(expected);
        // 查證斷言：開新的資料庫連線加總當前學習語言的全部紀錄
        String language = database.freshLearningLanguage();
        long stored = language == null ? 0 : database.freshStudyTimeTotalMs(language);
        assertThat(stored).as("資料庫 %s 的全部 duration_ms 加總", language).isEqualTo(expected);
    }

    @Then("{string} 的學習時間為：")
    public void 的學習時間為(String 統計期間, DataTable table) {
        List<Map<String, String>> rows = table.asMaps();
        assertThat(rows).as("表格只有一列").hasSize(1);
        String language = primaryTag(LanguageTags.of(rows.get(0).get("項目")));
        long minutes = Long.parseLong(rows.get(0).get("時間").replace("分鐘", "").trim());
        ApiResponse response = studyTime.last();
        // 回應斷言
        assertThat(response.status()).as("回應狀態（本文：%s）", response.body()).isEqualTo(200);
        var body = response.json();
        assertThat(body.path("from").asText()).as("from").isEqualTo(studyTime.from().toString());
        assertThat(body.path("to").asText()).as("to").isEqualTo(studyTime.to().toString());
        assertThat(body.path("language").asText()).as("language").isEqualTo(language);
        assertThat(roundToMinutes(body.path("durationMs").asLong(-1))).as("durationMs 四捨五入到分鐘").isEqualTo(minutes);
        if (minutes > 0) {
            assertThat(body.path("hasRecords").asBoolean(false)).as("hasRecords").isTrue();
        }
        // 查證斷言：開新的資料庫連線
        assertThat(database.freshLearningLanguage()).as("資料庫 settings 的學習語言").isEqualTo(language);
        long stored = database.freshStudyTimeMs(language, studyTime.from(), studyTime.to());
        assertThat(roundToMinutes(stored)).as("資料庫 %s 的 duration_ms 加總（毫秒 %d）", 統計期間, stored).isEqualTo(minutes);
    }

    @Then("期間內沒有學習紀錄")
    public void 期間內沒有學習紀錄() {
        ApiResponse response = studyTime.last();
        assertThat(response.status()).as("回應狀態（本文：%s）", response.body()).isEqualTo(200);
        assertThat(response.json().path("hasRecords").asBoolean(true)).as("hasRecords").isFalse();
        assertThat(response.json().path("durationMs").asLong(-1)).as("durationMs").isZero();
        String language = database.freshLearningLanguage();
        assertThat(database.freshStudyTimeRows(language, studyTime.from(), studyTime.to())).as("資料庫期間內的紀錄列數").isZero();
    }

    @Then("學習時間回覆尚未選擇學習語言")
    public void 學習時間回覆尚未選擇學習語言() {
        ApiResponse response = studyTime.last();
        assertThat(response.status()).as("回應狀態（本文：%s）", response.body()).isEqualTo(200);
        var body = response.json();
        assertThat(body.path("from").asText()).as("from").isEqualTo(studyTime.from().toString());
        assertThat(body.path("to").asText()).as("to").isEqualTo(studyTime.to().toString());
        assertThat(body.path("language").isNull()).as("language 為 null").isTrue();
        assertThat(body.path("hasRecords").asBoolean(true)).as("hasRecords").isFalse();
        assertThat(body.path("durationMs").asLong(-1)).as("durationMs").isZero();
        assertThat(body.path("totalDurationMs").asLong(-1)).as("totalDurationMs").isZero();
        assertThat(database.freshLearningLanguage()).as("資料庫 settings 的學習語言").isNull();
    }

    private static String primaryTag(String tag) {
        int dash = tag.indexOf('-');
        return dash < 0 ? tag : tag.substring(0, dash);
    }

    private static long roundToMinutes(long millis) {
        return Math.round(millis / 60_000.0);
    }
}
