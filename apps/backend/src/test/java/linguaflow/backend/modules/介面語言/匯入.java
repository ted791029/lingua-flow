package linguaflow.backend.modules.介面語言;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;
import java.util.Set;
import java.util.TreeMap;

import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import linguaflow.backend.drivers.modules.介面語言.TranslationImportDriver;
import linguaflow.backend.drivers.shared.LanguageTags;

public class 匯入 {

    private static final int SUCCESS = 0;
    private static final int FAILURE = 1;

    /** 匯入檔的格式與內容都正確，但這種語言不能匯入。 */
    private static final Set<String> REJECTED_LANGUAGES = Set.of("ms", "ar", "he");
    private static final Map<String, String> CODES = Map.of(
            "單字庫", "website.nav.vocabulary",
            "母語已改為○○", "website.settings.native.changed",
            "舊版說明", "website.legacy.note");
    /** 格式錯誤的翻譯檔中錯誤所在的行（第 2 行的結尾少了逗號）。 */
    private static final int MALFORMED_LINE = 3;

    private final TranslationImportDriver imports;

    public 匯入(TranslationImportDriver imports) {
        this.imports = imports;
    }

    @When("匯入 {string} 的介面翻譯檔")
    public void 匯入介面翻譯檔(String 語言) {
        String tag = LanguageTags.of(語言);
        imports.run(tag, tag, REJECTED_LANGUAGES.contains(tag) ? FAILURE : SUCCESS);
    }

    @When("匯入缺少選單文字 {string} 的 {string} 介面翻譯檔")
    public void 匯入缺少選單文字的介面翻譯檔(String 選單文字, String 語言) {
        String tag = LanguageTags.of(語言);
        imports.run(tag, tag + "-missing-vocabulary", SUCCESS);
        assertThat(imports.fileTexts()).as("翻譯檔缺少的文字").doesNotContainKey(code(選單文字));
    }

    @When("匯入格式錯誤的 {string} 介面翻譯檔")
    public void 匯入格式錯誤的介面翻譯檔(String 語言) {
        String tag = LanguageTags.of(語言);
        imports.run(tag, tag + "-malformed", FAILURE);
    }

    @When("匯入 {string} 少了語言名稱位置的 {string} 介面翻譯檔")
    public void 匯入少了語言名稱位置的介面翻譯檔(String 段落, String 語言) {
        String tag = LanguageTags.of(語言);
        imports.run(tag, tag + "-missing-language-name", FAILURE);
        assertThat(imports.fileTexts().get(code(段落))).as("翻譯檔的這一段").doesNotContain("{language}");
    }

    @When("匯入多了產品沒有使用的文字 {string} 的 {string} 介面翻譯檔")
    public void 匯入多了產品沒有使用的文字的介面翻譯檔(String 段落, String 語言) {
        String tag = LanguageTags.of(語言);
        imports.run(tag, tag + "-unused-text", SUCCESS);
        assertThat(imports.fileTexts()).as("翻譯檔多出的文字").containsKey(code(段落));
    }

    @Given("匯入選單文字 {string} 改為 {string} 的 {string} 介面翻譯檔")
    public void 匯入改過選單文字的介面翻譯檔(String 選單文字, String 文字, String 語言) {
        String tag = LanguageTags.of(語言);
        imports.run(tag, tag + "-edited", SUCCESS);
        imports.confirmAsPrecondition();
        assertThat(imports.storedTexts()).as("更新產品前的翻譯").containsEntry(code(選單文字), 文字);
    }

    @Then("介面翻譯匯入成功")
    public void 介面翻譯匯入成功() {
        assertExitCode(SUCCESS);
        assertThat(imports.productCodesInOutput()).as("輸出列出的代號").isEmpty();
        assertStored(imports.fileTexts());
    }

    @Then("介面翻譯匯入成功，並列出缺少選單文字 {string}")
    public void 介面翻譯匯入成功並列出缺少選單文字(String 選單文字) {
        String missing = code(選單文字);
        assertExitCode(SUCCESS);
        assertThat(imports.productCodesInOutput()).as("輸出列出的代號").containsExactly(missing);
        assertThat(imports.storedTexts()).as("缺少的文字沒有列").doesNotContainKey(missing);
        assertStored(imports.fileTexts());
    }

    @Then("介面翻譯匯入成功，並列出略過的文字 {string}")
    public void 介面翻譯匯入成功並列出略過的文字(String 段落) {
        String unused = code(段落);
        assertExitCode(SUCCESS);
        assertThat(imports.codesInOutput()).as("輸出列出的代號").contains(unused);
        assertThat(imports.productCodesInOutput()).as("輸出中產品使用的代號").isEmpty();
        Map<String, String> expected = new TreeMap<>(imports.fileTexts());
        expected.remove(unused);
        assertStored(expected);
    }

    @Then("介面翻譯匯入失敗，並說明格式錯誤的位置")
    public void 介面翻譯匯入失敗並說明格式錯誤的位置() {
        assertExitCode(FAILURE);
        assertThat(imports.positionInOutput()).as("輸出說明的行與欄：%s", imports.last().result().output()).hasSize(2);
        assertThat(imports.positionInOutput().get(0)).as("錯誤所在的行").isEqualTo(MALFORMED_LINE);
        assertThat(imports.positionInOutput().get(1)).as("錯誤所在的欄").isPositive();
        assertStored(imports.last().before());
    }

    @Then("介面翻譯匯入失敗，並指出是 {string} 這一段")
    public void 介面翻譯匯入失敗並指出是這一段(String 段落) {
        assertExitCode(FAILURE);
        assertThat(imports.productCodesInOutput()).as("輸出列出的代號").containsExactly(code(段落));
        String line = imports.last().result().output().lines().filter(text -> text.contains(code(段落)))
                .findFirst().orElseThrow();
        assertThat(line).as("這一段不同的變動內容").containsPattern("\\blanguage\\b");
        assertStored(imports.last().before());
    }

    @Then("介面翻譯匯入失敗，因為 {string}")
    public void 介面翻譯匯入失敗因為(String 原因) {
        assertExitCode(FAILURE);
        assertThat(imports.last().result().output()).as("輸出的原因").contains(原因);
        assertStored(imports.last().before());
    }

    private void assertExitCode(int expected) {
        assertThat(imports.last().result().exitCode())
                .as("匯入命令的結束代碼，輸出：%s", imports.last().result().output()).isEqualTo(expected);
    }

    private void assertStored(Map<String, String> expected) {
        assertThat(new TreeMap<>(imports.storedTexts())).as("資料庫中這種語言的翻譯").isEqualTo(new TreeMap<>(expected));
    }

    private static String code(String 段落) {
        String code = CODES.get(段落);
        if (code == null) {
            throw new IllegalArgumentException("尚未支援的介面文字：" + 段落);
        }
        return code;
    }
}
