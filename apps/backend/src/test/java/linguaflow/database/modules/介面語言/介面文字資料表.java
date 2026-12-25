package linguaflow.database.modules.介面語言;

import static org.assertj.core.api.Assertions.assertThat;

import java.sql.SQLException;
import java.util.Map;
import java.util.TreeMap;

import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import linguaflow.database.drivers.modules.介面語言.InterfaceTextTableDriver;
import linguaflow.database.drivers.modules.介面語言.InterfaceTextTableDriver.TextKey;

public class 介面文字資料表 {

    private static final Map<String, String> LANGUAGES = Map.of("法文", "fr", "日文", "ja");
    private static final Map<String, String> NAV_CODES =
            Map.of("首頁", "website.nav.home", "單字庫", "website.nav.vocabulary");

    private final InterfaceTextTableDriver interfaceTexts;

    public 介面文字資料表(InterfaceTextTableDriver interfaceTexts) {
        this.interfaceTexts = interfaceTexts;
    }

    @When("再寫入 {string} 的選單文字 {string} 為 {string}")
    public void 再寫入選單文字(String 語言, String 選單文字, String 翻譯) throws SQLException {
        interfaceTexts.attemptText(key(語言, 選單文字), 翻譯);
    }

    @When("寫入 {string} 的選單文字 {string} 為 {string}")
    public void 寫入選單文字(String 語言, String 選單文字, String 翻譯) throws SQLException {
        interfaceTexts.write(key(語言, 選單文字), 翻譯);
    }

    @Then("{string} 的選單文字 {string} 為 {string}")
    public void 選單文字為(String 語言, String 選單文字, String 翻譯) throws SQLException {
        assertThat(interfaceTexts.written().affectedRows()).as("寫入影響的列數").isEqualTo(1);
        Map<TextKey, String> expected = new TreeMap<>(interfaceTexts.written().rowsBefore());
        expected.put(key(語言, 選單文字), 翻譯);
        assertThat(interfaceTexts.allRows()).as("寫入後的所有列，其他列與寫入前相同").isEqualTo(expected);
    }

    private static TextKey key(String 語言, String 選單文字) {
        return new TextKey(lookUp(LANGUAGES, 語言), lookUp(NAV_CODES, 選單文字));
    }

    private static String lookUp(Map<String, String> values, String name) {
        String value = values.get(name);
        if (value == null) {
            throw new IllegalArgumentException("用語表沒有：" + name);
        }
        return value;
    }
}
