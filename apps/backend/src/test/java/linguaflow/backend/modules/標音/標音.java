package linguaflow.backend.modules.標音;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

import com.fasterxml.jackson.databind.JsonNode;

import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import linguaflow.backend.drivers.modules.查詢解釋.DictionaryDriver;
import linguaflow.backend.drivers.modules.標音.TranscriptionDriver;
import linguaflow.backend.drivers.modules.複習.ReviewDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.LanguageTags;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;

public class 標音 {

    // Transcription.label 對應的標示（契約 Transcription.yaml）
    private static final Map<String, String> LABELS = Map.of("present", "現在式", "past", "過去式", "noun", "名詞",
            "verb", "動詞", "adjective", "形容詞", "adverb", "副詞");

    private final TranscriptionDriver transcriptions;
    private final DictionaryDriver dictionary;
    private final ReviewDriver review;
    private final TestDatabaseDriver database;

    public 標音(TranscriptionDriver transcriptions, DictionaryDriver dictionary, ReviewDriver review,
            TestDatabaseDriver database) {
        this.transcriptions = transcriptions;
        this.dictionary = dictionary;
        this.review = review;
        this.database = database;
    }

    @When("取得 {string} {string} 的標音")
    public void 取得標音(String 語言, String 文字) {
        transcriptions.find(文字, LanguageTags.of(語言));
    }

    @Then("標音為 {string}")
    public void 標音為(String 標音) {
        TranscriptionDriver.Lookup lookup = transcriptions.last();
        assertTranscription(ok(lookup.response()).path("transcription"), lookup.language(), 標音);
        assertStored(lookup.language(), lookup.text(), 標音);
    }

    @Then("沒有標音")
    public void 沒有標音() {
        TranscriptionDriver.Lookup lookup = transcriptions.last();
        JsonNode body = ok(lookup.response());
        assertThat(body.has("transcription")).as("回應有 transcription：%s", body).isTrue();
        assertThat(body.path("transcription").isNull()).as("transcription 為 null：%s", body).isTrue();
        switch (lookup.language()) {
            case "en" -> {
                // 權威狀態：片語中恰有一個字沒有標音
                String[] words = matchKey(lookup.text()).split(" ");
                long missing = List.of(words).stream()
                        .filter(word -> database.freshTranscriptions("en", word).isEmpty()).count();
                assertThat(missing).as("%s 中沒有標音的字數", lookup.text()).isEqualTo(1);
            }
            case "fr" -> assertThat(database.freshTranscriptionCount("fr")).as("法文的標音列數").isZero();
            case "ja" -> {
                // 再讀確認：日文的標音可以取得，沒有標音是因為內容已全是假名
                JsonNode again = ok(transcriptions.fetch("行きました", "ja"));
                assertThat(again.path("transcription").isObject()).as("行きました的標音：%s", again).isTrue();
            }
            default -> throw new IllegalStateException("沒有定義查證方式的語言：" + lookup.language());
        }
    }

    @Then("單字庫的解釋附上標音 {string}")
    public void 單字庫的解釋附上標音(String 標音) {
        JsonNode body = ok(dictionary.lastLookup());
        String language = dictionary.entry().path("language").asText();
        assertTranscription(body.path("transcription"), language, 標音);
        assertThat(body.has("phonetic")).as("回應沒有 phonetic：%s", body).isFalse();
        body.path("senses").forEach(sense -> assertThat(sense.has("phonetic")).as("senses 沒有 phonetic：%s", body)
                .isFalse());
        assertStored(language, dictionary.entry().path("text").asText(), 標音);
    }

    @Then("下一張卡片的標音是 {string}")
    public void 下一張卡片的標音是(String 標音) {
        JsonNode card = ok(review.latest()).path("nextCard");
        var stored = database.freshCardEntry(card.path("entry").path("id").asLong());
        assertTranscription(card.path("transcription"), stored.language(), 標音);
        String text = card.path("entry").path("text").asText();
        if ("ja".equals(stored.language())) {
            assertThat(stored.sortKey()).isEqualTo(標音);
        } else {
            assertStored(stored.language(), text, 標音);
        }
    }

    private static JsonNode ok(ApiResponse response) {
        assertThat(response.status()).as("回應（本文：%s）", response.body()).isEqualTo(200);
        return response.json();
    }

    private static void assertTranscription(JsonNode transcription, String language, String expected) {
        assertThat(transcription.path("kind").asText(null)).as("標音種類（%s）", transcription)
                .isEqualTo("ja".equals(language) ? "hiragana" : "kk");
        List<String> readings = new ArrayList<>();
        transcription.path("readings").forEach(reading -> readings
                .add(written(reading.path("label").asText(null), reading.path("text").asText())));
        assertThat(String.join("、", readings)).isEqualTo(expected);
    }

    /** 查證斷言的權威狀態：日文比對單字庫的排列鍵，英文比對 transcriptions 的列。 */
    private void assertStored(String language, String text, String expected) {
        if ("ja".equals(language)) {
            assertThat(database.freshSortKeys("ja", text)).containsExactly(expected);
            return;
        }
        String[] words = matchKey(text).split(" ");
        if (words.length == 1) {
            assertThat(database.freshTranscriptions(language, words[0]).stream()
                    .map(row -> written(row.label(), row.reading())).collect(Collectors.joining("、")))
                    .isEqualTo(expected);
            return;
        }
        List<String> first = new ArrayList<>();
        for (String word : words) {
            var rows = database.freshTranscriptions(language, word);
            assertThat(rows).as("%s 的標音", word).isNotEmpty();
            assertThat(rows.get(0).position()).isEqualTo(1);
            first.add(rows.get(0).reading());
        }
        assertThat(String.join(" ", first)).isEqualTo(expected);
    }

    private static String written(String label, String reading) {
        if (label == null) {
            return reading;
        }
        assertThat(LABELS).as("未知的標示").containsKey(label);
        return LABELS.get(label) + " " + reading;
    }

    /** 單字庫比對鍵的規則（本 feature 的文字只需要撇號與大小寫）。 */
    private static String matchKey(String text) {
        return text.replace('’', '\'').trim().toLowerCase(Locale.ROOT);
    }
}
