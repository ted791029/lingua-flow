package linguaflow.database.modules.單字庫;

import java.sql.SQLException;

import io.cucumber.java.en.Given;
import io.cucumber.java.en.When;
import linguaflow.backend.drivers.shared.LanguageTags;
import linguaflow.database.drivers.modules.單字庫.VocabularyTableDriver;

public class 單字庫項目資料表 {

    private final VocabularyTableDriver vocabulary;

    public 單字庫項目資料表(VocabularyTableDriver vocabulary) {
        this.vocabulary = vocabulary;
    }

    @Given("已寫入 {string} 單字庫項目 {string}")
    public void 已寫入單字庫項目(String 語言, String 文字) throws SQLException {
        vocabulary.writeEntry(LanguageTags.of(語言), 文字);
    }

    @When("直接刪除單字庫項目 {string}")
    public void 直接刪除單字庫項目(String 文字) throws SQLException {
        vocabulary.deleteEntryDirectly(文字);
    }

    @When("再寫入 {string} 單字庫項目 {string}")
    public void 再寫入單字庫項目(String 語言, String 文字) throws SQLException {
        vocabulary.attemptRejectedEntry(LanguageTags.of(語言), 文字);
    }
}
