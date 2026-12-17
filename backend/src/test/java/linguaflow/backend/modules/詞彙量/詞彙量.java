package linguaflow.backend.modules.詞彙量;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;

import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import linguaflow.backend.drivers.modules.詞彙量.VocabularyCountsDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.LanguageTags;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;

public class 詞彙量 {

    private final VocabularyCountsDriver counts;
    private final TestDatabaseDriver database;

    public 詞彙量(VocabularyCountsDriver counts, TestDatabaseDriver database) {
        this.counts = counts;
        this.database = database;
    }

    @When("查看詞彙量")
    public void 查看詞彙量() {
        counts.view();
    }

    @Then("詞彙量回覆尚未選擇學習語言")
    public void 詞彙量回覆尚未選擇學習語言() {
        ApiResponse response = counts.last();
        assertThat(response.status()).as("回應狀態（本文：%s）", response.body()).isEqualTo(200);
        var body = response.json();
        assertThat(body.path("language").isNull()).as("language 為 null").isTrue();
        assertThat(body.path("total").asLong(-1)).as("total").isZero();
        assertThat(body.path("mastered").asLong(-1)).as("mastered").isZero();
        assertThat(body.path("memorizing").asLong(-1)).as("memorizing").isZero();
        assertThat(database.freshLearningLanguage()).as("資料庫 settings 的學習語言").isNull();
    }

    @Then("詞彙量如下：")
    public void 詞彙量如下(DataTable table) {
        List<Map<String, String>> rows = table.asMaps();
        assertThat(rows).as("詞彙量表格只有一列").hasSize(1);
        Map<String, String> row = rows.get(0);
        String language = LanguageTags.of(row.get("語言"));
        long total = Long.parseLong(row.get("總數"));
        long mastered = Long.parseLong(row.get("已熟練"));
        long memorizing = Long.parseLong(row.get("記憶中"));
        ApiResponse response = counts.last();
        assertThat(response.status()).as("回應狀態（本文：%s）", response.body()).isEqualTo(200);
        var body = response.json();
        assertThat(body.path("language").asText()).as("language").isEqualTo(language);
        assertThat(body.path("total").asLong(-1)).as("total").isEqualTo(total);
        assertThat(body.path("mastered").asLong(-1)).as("mastered").isEqualTo(mastered);
        assertThat(body.path("memorizing").asLong(-1)).as("memorizing").isEqualTo(memorizing);
        // 權威狀態：開新的資料庫連線，settings 的學習語言與依 status 分組的列數
        assertThat(database.freshLearningLanguage()).as("資料庫 settings 的學習語言").isEqualTo(language);
        long[] stored = database.freshStatusCounts(language);
        assertThat(stored[0]).as("資料庫的總數").isEqualTo(total);
        assertThat(stored[1]).as("資料庫的已熟練數").isEqualTo(mastered);
        assertThat(stored[2]).as("資料庫的記憶中數").isEqualTo(memorizing);
    }
}
