package linguaflow.backend.modules.介面語言;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import io.cucumber.java.DataTableType;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import linguaflow.backend.drivers.modules.介面語言.InterfaceTextDriver;
import linguaflow.backend.drivers.modules.介面語言.TranslationImportDriver;
import linguaflow.backend.drivers.shared.InterfaceTranslationFiles;
import linguaflow.backend.drivers.shared.LanguageTags;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;

public class 介面文字 {

    /** 插件設定的一個項目與它的介面文字。 */
    public record PluginSettingText(String 項目, String 文字) {
    }

    private final InterfaceTextDriver interfaceTexts;
    private final TranslationImportDriver imports;
    private final TestDatabaseDriver database;

    public 介面文字(InterfaceTextDriver interfaceTexts, TranslationImportDriver imports, TestDatabaseDriver database) {
        this.imports = imports;
        this.interfaceTexts = interfaceTexts;
        this.database = database;
    }

    @DataTableType
    public PluginSettingText pluginSettingText(Map<String, String> row) {
        return new PluginSettingText(row.get("項目"), row.get("文字"));
    }

    @When("取得介面文字")
    public void 取得介面文字() {
        imports.confirmAsPrecondition();
        interfaceTexts.fetch();
    }

    @Then("介面語言為 {string}")
    public void 介面語言為(String 語言) {
        String tag = LanguageTags.of(語言);
        assertOk();
        assertThat(interfaceTexts.interfaceLanguage()).as("回應的介面語言").isEqualTo(tag);
        assertThat(interfaceTexts.layers().get(0).language()).as("第一層文字的語言").isEqualTo(tag);

        assertThat(database.freshInterfaceTexts(tag)).as("interface_texts 中 %s 的列", tag).isNotEmpty();
        String nativeLanguage = database.freshNativeLanguage();
        if (nativeLanguage != null && !nativeLanguage.equals(tag)) {
            assertThat(database.freshInterfaceTexts(nativeLanguage))
                    .as("介面語言不是母語，是因為母語 %s 沒有介面翻譯", nativeLanguage).isEmpty();
        }
    }

    @Then("側邊選單的介面文字依序為 {string}")
    public void 側邊選單的介面文字依序為(String 選單文字) {
        List<String> expected = List.of(選單文字.split("、"));
        assertOk();
        assertThat(interfaceTexts.respondedTexts(InterfaceTextDriver.NAV_CODES)).as("回應的側邊選單文字")
                .isEqualTo(expected);
        Set<String> seen = new HashSet<>();
        for (InterfaceTextDriver.Layer layer : interfaceTexts.layers()) {
            for (String code : layer.texts().keySet()) {
                assertThat(seen.add(code)).as("代號 %s 只能出現在一層", code).isTrue();
            }
        }
        assertThat(interfaceTexts.storedTexts(InterfaceTextDriver.NAV_CODES)).as("資料庫的側邊選單文字")
                .isEqualTo(expected);
    }

    @Then("插件設定的介面文字如下：")
    public void 插件設定的介面文字如下(List<PluginSettingText> 項目們) {
        assertOk();
        List<String> codes = 項目們.stream().map(row -> InterfaceTextDriver.pluginSettingsCode(row.項目())).toList();
        List<String> expected = 項目們.stream().map(PluginSettingText::文字).toList();
        assertThat(interfaceTexts.respondedTexts(codes)).as("回應的插件設定文字").isEqualTo(expected);
        assertThat(interfaceTexts.storedTexts(codes)).as("資料庫的插件設定文字").isEqualTo(expected);
    }

    @Then("全部的介面文字都有 {string} 的翻譯")
    public void 全部的介面文字都有的翻譯(String 語言) {
        String tag = LanguageTags.of(語言);
        Set<String> allCodes = InterfaceTranslationFiles.builtIn("zh-Hant").keySet();
        assertOk();
        assertThat(interfaceTexts.interfaceLanguage()).as("回應的介面語言").isEqualTo(tag);
        assertThat(interfaceTexts.layers()).as("沒有以其他語言補上的文字").hasSize(1);
        InterfaceTextDriver.Layer layer = interfaceTexts.layers().get(0);
        assertThat(layer.language()).as("這一層文字的語言").isEqualTo(tag);
        assertThat(layer.texts().keySet()).as("回應的代號").containsExactlyInAnyOrderElementsOf(allCodes);
        assertThat(database.freshInterfaceTexts(tag).keySet()).as("資料庫的代號")
                .containsExactlyInAnyOrderElementsOf(allCodes);
    }

    private void assertOk() {
        assertThat(interfaceTexts.last().status()).as("介面文字 API 的回應狀態：%s", interfaceTexts.last().body())
                .isEqualTo(200);
    }
}
