package linguaflow.database.modules.單字庫;

import static org.assertj.core.api.Assertions.assertThat;

import java.sql.SQLException;

import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import linguaflow.database.drivers.modules.單字庫.VocabularyTableDriver;

public class 例句資料表 {

    private final VocabularyTableDriver vocabulary;

    public 例句資料表(VocabularyTableDriver vocabulary) {
        this.vocabulary = vocabulary;
    }

    @Given("已寫入單字庫項目 {string} 的例句 {string}")
    public void 已寫入例句(String 文字, String 例句) throws SQLException {
        vocabulary.writeExample(文字, 例句);
    }

    @Then("單字庫項目 {string} 的例句已一併刪除")
    public void 例句已一併刪除(String 文字) throws SQLException {
        // 權威狀態：開新的資料庫連線，項目已不在，且它的例句列數為 0（刪除前大於 0）
        assertThat(vocabulary.examplesBeforeDelete(文字)).as("刪除前的例句列數").isPositive();
        assertThat(vocabulary.entryExists(文字)).as("單字庫項目 %s 仍在 vocabulary_entries", 文字).isFalse();
        assertThat(vocabulary.exampleCount(文字)).as("單字庫項目 %s 刪除後的例句列數", 文字).isZero();
    }

    @When("再寫入單字庫項目 {string} 的例句 {string}")
    public void 再寫入例句(String 文字, String 例句) throws SQLException {
        vocabulary.attemptRejectedExample(文字, 例句);
    }
}
