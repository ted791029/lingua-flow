package linguaflow.backend.modules.單字庫;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.databind.JsonNode;

import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver.Kind;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver.Operation;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;
import linguaflow.backend.drivers.shared.TestDatabaseDriver.StoredEntry;

public class 列表 {

    /** 表格整理出的一筆項目：原文、翻譯（沒有時為 null）、狀態與依序的例句。 */
    private record Expected(String text, String translation, String status, List<String> examples) {
    }

    private final VocabularyDriver vocabulary;
    private final TestDatabaseDriver database;

    public 列表(VocabularyDriver vocabulary, TestDatabaseDriver database) {
        this.vocabulary = vocabulary;
        this.database = database;
    }

    @When("查看單字庫")
    public void 查看單字庫() {
        vocabulary.clearConditions();
        vocabulary.record(Kind.LIST, vocabulary.list("word"), vocabulary.list("phrase"));
    }

    @When("篩選狀態 {string}")
    public void 篩選狀態(String 狀態) {
        vocabulary.filterStatus(狀態);
        vocabulary.record(Kind.LIST, vocabulary.list("word"), vocabulary.list("phrase"));
    }

    @When("搜尋 {string}")
    public void 搜尋(String 文字) {
        vocabulary.search(文字);
        vocabulary.record(Kind.LIST, vocabulary.list("word"), vocabulary.list("phrase"));
    }

    @When("查看單字庫 {string} 分頁第 {int} 頁")
    public void 查看單字庫分頁第頁(String 分頁, int 頁次) {
        String type = typeOf(分頁);
        vocabulary.viewedPage(type, 頁次);
        vocabulary.record(Kind.PAGE, vocabulary.page(type, 頁次));
    }

    @Then("單字庫的 {string} 分頁列出下列項目：")
    public void 單字庫的分頁列出下列項目(String 分頁, DataTable table) {
        String type = typeOf(分頁);
        List<Expected> expected = expectedEntries(table.asMaps());
        Operation operation = vocabulary.lastOperation();
        assertThat(operation.kind()).as("這次的動作").isEqualTo(Kind.LIST);
        ApiResponse response = operation.responses()["word".equals(type) ? 0 : 1];
        assertThat(response.status()).as("單字庫列表的回應（本文：%s）", response.body()).isEqualTo(200);
        List<JsonNode> items = new ArrayList<>();
        response.json().path("items").forEach(items::add);
        assertThat(items.stream().map(列表::describe).toList()).as("%s分頁", 分頁)
                .isEqualTo(expected.stream().map(列表::describe).toList());
        assertThat(response.json().path("total").asLong()).as("total").isEqualTo(expected.size());
        // 權威狀態：只查當前學習語言、該分頁、符合保存的查詢條件的列
        assertThat(matching(database.freshEntries(database.freshLearningLanguage()), type).stream()
                .map(列表::describe).toList()).as("資料庫中的%s分頁", 分頁)
                .isEqualTo(expected.stream().map(列表::describe).toList());
    }

    @Then("單字庫的 {string} 分頁顯示共 {int} 筆、第 {int} 頁")
    public void 單字庫的分頁顯示共筆第頁(String 分頁, int 筆數, int 頁次) {
        String type = typeOf(分頁);
        Operation operation = vocabulary.lastOperation();
        assertThat(operation.kind()).as("這次的動作").isEqualTo(Kind.LIST);
        ApiResponse response = operation.responses()["word".equals(type) ? 0 : 1];
        assertThat(response.status()).as("單字庫列表的回應（本文：%s）", response.body()).isEqualTo(200);
        assertThat(response.json().path("total").asLong()).as("total").isEqualTo(筆數);
        assertThat(response.json().path("page").asInt()).as("page").isEqualTo(頁次);
        assertThat(database.freshTypeCount(database.freshLearningLanguage(), type)).as("資料庫的%s列數", 分頁)
                .isEqualTo(筆數);
    }

    @Then("單字庫的 {string} 分頁共有 {int} 筆，第 {int} 頁列出 {int} 筆")
    public void 單字庫的分頁共有筆第頁列出筆(String 分頁, int 總數, int 頁次, int 筆數) {
        String type = typeOf(分頁);
        Operation operation = vocabulary.lastOperation();
        assertThat(operation.kind()).as("這次的動作").isEqualTo(Kind.PAGE);
        ApiResponse response = operation.responses()[0];
        assertThat(response.status()).as("單字庫列表的回應（本文：%s）", response.body()).isEqualTo(200);
        JsonNode body = response.json();
        assertThat(body.path("total").asLong()).as("total").isEqualTo(總數);
        assertThat(body.path("page").asInt()).as("page").isEqualTo(頁次);
        assertThat(body.path("pageSize").asInt()).as("pageSize（VocabularyPage）").isEqualTo(PAGE_SIZE);
        assertThat(body.path("items").size()).as("這一頁的筆數").isEqualTo(筆數);
        // 權威狀態：依 sort_key（空值排最後）、match_key 排列後跳過前面幾頁的 id 與回應依序相同
        String language = database.freshLearningLanguage();
        assertThat(database.freshTypeCount(language, type)).as("資料庫的%s列數", 分頁).isEqualTo(總數);
        List<Long> ids = database.freshEntryIds(language, type);
        List<Long> expectedIds = ids.stream().skip((long) (頁次 - 1) * PAGE_SIZE).limit(PAGE_SIZE).toList();
        List<Long> actualIds = new ArrayList<>();
        body.path("items").forEach(item -> actualIds.add(item.path("id").asLong()));
        assertThat(actualIds).as("這一頁的 id 依序").isEqualTo(expectedIds);
    }

    @Then("單字庫兩個分頁的筆數如下：")
    public void 單字庫兩個分頁的筆數如下(DataTable table) {
        Operation operation = vocabulary.lastOperation();
        assertThat(operation.kind()).as("這次的動作").isEqualTo(Kind.LIST);
        List<StoredEntry> stored = database.freshEntries(database.freshLearningLanguage());
        for (Map<String, String> row : table.asMaps()) {
            String type = typeOf(row.get("分頁"));
            int count = Integer.parseInt(row.get("筆數"));
            ApiResponse response = operation.responses()["word".equals(type) ? 0 : 1];
            assertThat(response.status()).as("單字庫列表的回應（本文：%s）", response.body()).isEqualTo(200);
            assertThat(response.json().path("total").asLong()).as("%s分頁的 total", row.get("分頁")).isEqualTo(count);
            // 權威狀態：符合保存的查詢條件的列數
            assertThat(matching(stored, type)).as("資料庫中的%s分頁", row.get("分頁")).hasSize(count);
        }
    }

    private static final int PAGE_SIZE = 50;

    private static String typeOf(String 分頁) {
        return switch (分頁) {
            case "單字" -> "word";
            case "片語" -> "phrase";
            default -> throw new IllegalArgumentException("未知的分頁：" + 分頁);
        };
    }

    /** 資料庫的列中屬於某類型、符合保存的查詢條件（狀態與搜尋文字不分大小寫）的，保持原本的排列。 */
    private List<StoredEntry> matching(List<StoredEntry> stored, String type) {
        return stored.stream().filter(entry -> entry.type().equals(type)).filter(this::matchesConditions).toList();
    }

    private boolean matchesConditions(StoredEntry entry) {
        VocabularyDriver.Conditions conditions = vocabulary.conditions();
        if (conditions.status() != null && !conditions.status().equals(entry.status())) {
            return false;
        }
        return conditions.search() == null
                || entry.text().toLowerCase(java.util.Locale.ROOT)
                        .contains(conditions.search().trim().toLowerCase(java.util.Locale.ROOT));
    }

    @Then("單字庫回覆尚未選擇學習語言")
    public void 單字庫回覆尚未選擇學習語言() {
        Operation operation = vocabulary.lastOperation();
        assertThat(operation.kind()).isEqualTo(Kind.LIST);
        for (ApiResponse response : operation.responses()) {
            assertThat(response.status()).as("單字庫列表的回應（本文：%s）", response.body()).isEqualTo(200);
            assertThat(response.json().path("items").size()).as("items").isZero();
            assertThat(response.json().path("total").asLong()).as("total").isZero();
        }
        vocabulary.fetchAll();
        ApiResponse all = vocabulary.lastAll();
        assertThat(all.status()).isEqualTo(200);
        assertThat(all.json().path("items").size()).as("GET /api/vocabulary/all 的 items").isZero();
        assertThat(database.freshLearningLanguage()).as("資料庫 settings 的學習語言").isNull();
        // 單字庫本來就是空的，列表為空不能證明是因為尚未選擇學習語言：放一筆英文單字再讀一次
        database.insertEnglishProbe();
        try {
            for (String type : List.of("word", "phrase")) {
                ApiResponse page = vocabulary.list(type);
                assertThat(page.json().path("items").size()).as("有英文單字時 %s 分頁仍沒有項目", type).isZero();
                assertThat(page.json().path("total").asLong()).as("total").isZero();
            }
            vocabulary.fetchAll();
            assertThat(vocabulary.lastAll().json().path("items").size()).as("有英文單字時 all 仍沒有項目").isZero();
        } finally {
            database.deleteEnglishProbe();
        }
    }

    @Then("單字庫列出下列項目：")
    public void 單字庫列出下列項目(DataTable table) {
        List<Expected> expected = expectedEntries(table.asMaps());
        Operation operation = vocabulary.lastOperation();
        // 回應斷言：依這次的動作
        switch (operation.kind()) {
            case LIST -> assertList(operation, expected);
            case ADD -> {
                ApiResponse response = operation.responses()[0];
                assertThat(response.status()).as("加入的回應（本文：%s）", response.body()).isIn(200, 201);
                assertSameText(response.json(), expected);
            }
            case SWITCH_STATUS -> {
                ApiResponse response = operation.responses()[0];
                assertThat(response.status()).as("切換狀態的回應（本文：%s）", response.body()).isEqualTo(200);
                assertSameText(response.json(), expected);
            }
            case TRANSLATE -> {
                ApiResponse response = operation.responses()[0];
                assertThat(response.status()).as("修改翻譯的回應（本文：%s）", response.body()).isEqualTo(200);
                assertThat(describe(response.json())).as("回應的項目").isEqualTo(describe(
                        expected.stream().filter(candidate -> candidate.text().equalsIgnoreCase(response.json().path("text").asText()))
                                .findFirst().orElseThrow()));
            }
            default -> throw new IllegalStateException("這次的動作不能斷言單字庫列表：" + operation.kind());
        }
        // 查證斷言：開新的資料庫連線，只查當前學習語言的列
        List<StoredEntry> stored = database.freshEntries(database.freshLearningLanguage());
        if (operation.kind() == Kind.LIST) {
            assertThat(stored.stream().filter(this::matchesConditions).map(列表::describe).toList())
                    .as("資料庫中的單字庫").isEqualTo(expected.stream().map(列表::describe).toList());
            return;
        }
        for (Expected entry : expected) {
            List<StoredEntry> matches = stored.stream().filter(candidate -> candidate.text().equalsIgnoreCase(entry.text()))
                    .toList();
            assertThat(matches).as("資料庫中的 %s", entry.text()).hasSize(1);
            assertThat(describe(matches.get(0))).isEqualTo(describe(entry));
        }
    }

    private void assertList(Operation operation, List<Expected> expected) {
        List<JsonNode> items = new ArrayList<>();
        for (ApiResponse response : operation.responses()) {
            assertThat(response.status()).as("單字庫列表的回應（本文：%s）", response.body()).isEqualTo(200);
            response.json().path("items").forEach(items::add);
            assertThat(response.json().path("total").asLong()).as("total").isEqualTo(response.json().path("items").size());
        }
        assertThat(items.stream().map(item -> describe(item)).toList()).as("單字庫列表").isEqualTo(
                expected.stream().map(列表::describe).toList());
    }

    private static void assertSameText(JsonNode item, List<Expected> expected) {
        Expected entry = expected.stream().filter(candidate -> candidate.text().equalsIgnoreCase(item.path("text").asText()))
                .findFirst().orElseThrow(() -> new AssertionError("表格沒有回應項目的文字：" + item.path("text").asText()));
        assertThat(item.path("text").asText()).as("項目的文字（含大小寫）").isEqualTo(entry.text());
        assertThat(item.path("status").asText()).isEqualTo(entry.status());
    }

    private static List<Expected> expectedEntries(List<Map<String, String>> rows) {
        List<Expected> entries = new ArrayList<>();
        String text = null;
        String translation = null;
        String status = null;
        List<String> examples = null;
        for (Map<String, String> row : rows) {
            String original = blankToNull(row.get("原文"));
            if (original != null) {
                if (text != null) {
                    entries.add(new Expected(text, translation, status, examples));
                }
                text = original;
                translation = blankToNull(row.get("翻譯"));
                status = VocabularyDriver.statusValue(row.get("狀態"));
                examples = new ArrayList<>();
            }
            examples.add(row.get("例句"));
        }
        if (text != null) {
            entries.add(new Expected(text, translation, status, examples));
        }
        return entries;
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value;
    }

    private static String describe(Expected entry) {
        return entry.text() + "|" + entry.translation() + "|" + entry.status() + "|" + entry.examples();
    }

    private static String describe(StoredEntry entry) {
        return entry.text() + "|" + entry.translation() + "|" + entry.status() + "|" + entry.examples();
    }

    private static String describe(JsonNode item) {
        List<String> examples = new ArrayList<>();
        item.path("examples").forEach(example -> examples.add(example.path("original").asText()));
        return item.path("text").asText() + "|" + (item.path("translation").isNull() ? null : item.path("translation").asText())
                + "|" + item.path("status").asText() + "|" + examples;
    }
}
