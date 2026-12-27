package linguaflow.database.modules.複習;

import static org.assertj.core.api.Assertions.assertThat;

import java.sql.SQLException;

import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import linguaflow.database.drivers.modules.單字庫.VocabularyTableDriver;
import linguaflow.database.drivers.modules.複習.ReviewTableDriver;

public class 複習進度資料表 {

    private final ReviewTableDriver review;
    private final VocabularyTableDriver vocabulary;

    public 複習進度資料表(ReviewTableDriver review, VocabularyTableDriver vocabulary) {
        this.review = review;
        this.vocabulary = vocabulary;
    }

    @Given("已寫入單字庫項目 {string} 的複習進度")
    public void 已寫入複習進度(String 文字) throws SQLException {
        review.writeProgress(文字);
    }

    @When("再寫入單字庫項目 {string} 的複習進度")
    public void 再寫入複習進度(String 文字) throws SQLException {
        review.attemptRejectedProgress(文字);
    }

    @When("把單字庫項目 {string} 連續記得的次數改為 {int}，不記下忘記的時刻")
    public void 改連續次數不記忘記時刻(String 文字, int 次數) throws SQLException {
        review.attemptRejectedStreak(文字, 次數);
    }

    @Then("單字庫項目 {string} 的複習進度已一併刪除")
    public void 複習進度已一併刪除(String 文字) throws SQLException {
        // 查證斷言：項目與它的進度都已不在（進度由外鍵連帶刪除）
        assertThat(vocabulary.entryExists(文字)).as("vocabulary_entries 仍有 %s", 文字).isFalse();
        assertThat(review.progressCount(文字)).as("review_progress 仍有 %s 的列", 文字).isZero();
    }
}
