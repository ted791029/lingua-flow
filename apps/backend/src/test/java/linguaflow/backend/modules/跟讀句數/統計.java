package linguaflow.backend.modules.跟讀句數;

import static org.assertj.core.api.Assertions.assertThat;

import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import linguaflow.backend.drivers.modules.跟讀句數.ShadowingDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;

public class 統計 {

    private final ShadowingDriver shadowing;
    private final TestDatabaseDriver database;

    public 統計(ShadowingDriver shadowing, TestDatabaseDriver database) {
        this.shadowing = shadowing;
        this.database = database;
    }

    @When("查看 {string} 的跟讀句數")
    public void 查看的跟讀句數(String 統計期間) {
        shadowing.view(統計期間);
    }

    @Then("{string} 的跟讀句數為 {string}")
    public void 的跟讀句數為(String 統計期間, String 句數) {
        long expected = sentences(句數);
        ApiResponse response = shadowing.last();
        String language = database.freshLearningLanguage();
        // 回應斷言
        assertThat(response.status()).as("回應狀態（本文：%s）", response.body()).isEqualTo(200);
        var body = response.json();
        assertThat(body.path("from").asText()).as("from").isEqualTo(shadowing.from().toString());
        assertThat(body.path("to").asText()).as("to").isEqualTo(shadowing.to().toString());
        assertThat(body.path("language").asText()).as("language").isEqualTo(language);
        assertThat(body.path("count").asLong(-1)).as("count").isEqualTo(expected);
        // 查證斷言：開新的資料庫連線
        assertThat(database.freshShadowingRows(language, shadowing.from(), shadowing.to()))
                .as("資料庫 %s 期間內的跟讀紀錄列數", 統計期間).isEqualTo(expected);
    }

    @Then("總跟讀句數為 {string}")
    public void 總跟讀句數為(String 句數) {
        long expected = sentences(句數);
        ApiResponse response = shadowing.last();
        // 回應斷言
        assertThat(response.status()).as("回應狀態（本文：%s）", response.body()).isEqualTo(200);
        assertThat(response.json().path("totalCount").asLong(-1)).as("totalCount").isEqualTo(expected);
        // 查證斷言：開新的資料庫連線計數當前學習語言的全部紀錄
        String language = database.freshLearningLanguage();
        assertThat(database.freshShadowingTotal(language)).as("資料庫 %s 的全部跟讀紀錄列數", language).isEqualTo(expected);
    }

    @Then("跟讀句數回覆尚未選擇學習語言")
    public void 跟讀句數回覆尚未選擇學習語言() {
        ApiResponse response = shadowing.last();
        assertThat(response.status()).as("回應狀態（本文：%s）", response.body()).isEqualTo(200);
        var body = response.json();
        assertThat(body.path("from").asText()).as("from").isEqualTo(shadowing.from().toString());
        assertThat(body.path("to").asText()).as("to").isEqualTo(shadowing.to().toString());
        assertThat(body.has("language") && body.path("language").isNull()).as("language 為 null").isTrue();
        assertThat(body.path("count").asLong(-1)).as("count").isZero();
        assertThat(body.path("totalCount").asLong(-1)).as("totalCount").isZero();
        assertThat(database.freshLearningLanguage()).as("資料庫 settings 的學習語言").isNull();
    }

    private static long sentences(String 句數) {
        return Long.parseLong(句數.replace("句", "").trim());
    }
}
