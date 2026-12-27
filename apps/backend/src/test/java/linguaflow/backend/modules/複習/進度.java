package linguaflow.backend.modules.複習;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.databind.JsonNode;

import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver;
import linguaflow.backend.drivers.modules.複習.ReviewDriver;
import linguaflow.backend.drivers.shared.ApiDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.TestClock;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;

public class 進度 {

    /** 連續記得第 1 次起的間隔天數（20261225-153844/FR-005）。 */
    private static final int[] INTERVAL_DAYS = {1, 3, 7, 14, 30, 60};

    private final ReviewDriver review;
    private final VocabularyDriver vocabulary;
    private final ApiDriver api;
    private final TestDatabaseDriver database;
    private final TestClock clock;

    public 進度(ReviewDriver review, VocabularyDriver vocabulary, ApiDriver api, TestDatabaseDriver database,
            TestClock clock) {
        this.review = review;
        this.vocabulary = vocabulary;
        this.api = api;
        this.database = database;
        this.clock = clock;
    }

    @Given("{string} 已連續記得 {int} 次，今天到期")
    public void 今天到期(String 文字, int 次數) {
        remembered(文字, 次數, clock.today());
    }

    @Given("{string} 已連續記得 {int} 次，{int} 天前到期")
    public void 天前到期(String 文字, int 次數, int 天數) {
        remembered(文字, 次數, clock.today().minusDays(天數));
    }

    @Given("{string} 已連續記得 {int} 次，{int} 天後到期")
    public void 天後到期(String 文字, int 次數, int 天數) {
        remembered(文字, 次數, clock.today().plusDays(天數));
    }

    /** 由到期日往回推算每一次「記得」的日期，再依序經由 API 送出。 */
    private void remembered(String 文字, int 次數, LocalDate due) {
        long id = vocabulary.idOf(文字);
        vocabulary.deletedId(id);
        List<LocalDate> dates = new ArrayList<>();
        LocalDate date = due;
        for (int i = 次數; i >= 1; i--) {
            date = date.minusDays(interval(i));
            dates.add(0, date);
        }
        for (int i = 0; i < dates.size(); i++) {
            String time = TestClock.format(clock.at(dates.get(i)));
            ApiResponse response = review.post(review.body(id, "記得", i, time, time));
            assertThat(response.status()).as("建立進度第 %s 次（本文：%s）", i + 1, response.body()).isEqualTo(200);
            assertThat(response.json().path("counted").asBoolean()).isTrue();
            assertThat(response.json().path("streak").asInt()).isEqualTo(i + 1);
        }
        assertThat(database.freshProgress(id).orElseThrow().dueDate()).as("due_date").isEqualTo(due);
    }

    private static int interval(int streak) {
        return INTERVAL_DAYS[Math.min(streak, INTERVAL_DAYS.length) - 1];
    }

    @Then("複習顯示到期 {int} 張、新卡 {int} 張")
    public void 複習顯示張數(int 到期, int 新卡) {
        // 回應斷言
        ApiResponse response = review.latest();
        assertThat(response.status()).as("複習回應（本文：%s）", response.body()).isEqualTo(200);
        JsonNode status = response.json().path("status");
        assertThat(status.path("dueCount").asInt(-1)).as("dueCount").isEqualTo(到期);
        assertThat(status.path("newCount").asInt(-1)).as("newCount").isEqualTo(新卡);
        // 再讀確認
        JsonNode reread = statusAt(TestClock.format(clock.now()));
        assertThat(reread.path("dueCount").asInt(-1)).isEqualTo(到期);
        assertThat(reread.path("newCount").asInt(-1)).isEqualTo(新卡);
        // 權威狀態
        var cards = database.freshMemorizing(database.freshLearningLanguage());
        assertThat(cards.stream().filter(card -> card.dueDate() != null && !card.dueDate().isAfter(clock.today())))
                .hasSize(到期);
        assertThat(cards.stream().filter(card -> card.dueDate() == null)).hasSize(新卡);
    }

    @Then("{string} 在 {int} 天後再出現")
    public void 天後再出現(String 文字, int 天數) {
        ApiResponse response = review.choice().response();
        assertThat(response).as("選擇有送出").isNotNull();
        assertThat(response.status()).as("保存選擇的回應（本文：%s）", response.body()).isEqualTo(200);
        assertThat(response.json().path("counted").asBoolean()).as("counted").isTrue();
        // 再讀確認：到期的張數在第「天數」天才增加
        int before = statusAt(TestClock.format(clock.at(clock.today().plusDays(天數 - 1)))).path("dueCount").asInt();
        int after = statusAt(TestClock.format(clock.at(clock.today().plusDays(天數)))).path("dueCount").asInt();
        assertThat(after).as("第 %s 天的到期張數", 天數).isGreaterThan(before);
        // 權威狀態
        assertThat(database.freshProgress(review.choice().entryId()).orElseThrow().dueDate())
                .isEqualTo(clock.today().plusDays(天數));
        assertThat(database.freshCardEntry(review.choice().entryId()).text()).isEqualTo(文字);
    }

    @Then("{string} 的複習進度已一併刪除")
    public void 複習進度已一併刪除(String 文字) {
        var operation = vocabulary.lastOperation();
        assertThat(operation.kind()).isEqualTo(VocabularyDriver.Kind.DELETE);
        assertThat(operation.responses()[0].status()).isEqualTo(204);
        long id = vocabulary.lastDeletedId();
        assertThat(database.freshEntryExists(id)).as("vocabulary_entries 仍有 %s", 文字).isFalse();
        assertThat(database.freshProgress(id)).as("review_progress 仍有 %s 的列", 文字).isEmpty();
    }

    private JsonNode statusAt(String now) {
        ApiResponse response = api.get(ApiDriver.withQuery("/api/review/status", Map.of("now", now)));
        assertThat(response.status()).as("取得張數（本文：%s）", response.body()).isEqualTo(200);
        return response.json();
    }
}
