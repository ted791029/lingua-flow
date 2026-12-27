package linguaflow.backend.drivers.modules.介面語言;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;

import org.springframework.boot.test.context.TestComponent;

import com.fasterxml.jackson.databind.JsonNode;

import io.cucumber.spring.ScenarioScope;
import linguaflow.backend.drivers.shared.ApiDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;

/** 取得介面文字（{@code GET /api/interface-texts}），並依分層回應或資料庫讀出一個代號實際顯示的文字。 */
@TestComponent
@ScenarioScope
public class InterfaceTextDriver {

    /** 側邊選單的代號，依顯示的順序。 */
    public static final List<String> NAV_CODES =
            List.of("website.nav.home", "website.nav.vocabulary", "website.nav.review", "website.nav.settings");

    private static final Map<String, String> PLUGIN_SETTINGS_CODES = Map.of(
            "標題", "extension.settings.title",
            "顯示字幕翻譯", "extension.settings.showTranslation",
            "快速切換", "extension.settings.quickSwitch");

    /** 回應中的一層：這一層文字的語言與代號對文字。 */
    public record Layer(String language, Map<String, String> texts) {
    }

    private final ApiDriver api;
    private final TestDatabaseDriver database;
    private ApiResponse last;

    public InterfaceTextDriver(ApiDriver api, TestDatabaseDriver database) {
        this.api = api;
        this.database = database;
    }

    public void fetch() {
        last = api.get("/api/interface-texts");
    }

    public ApiResponse last() {
        if (last == null) {
            throw new IllegalStateException("本情境尚未取得介面文字");
        }
        return last;
    }

    public String interfaceLanguage() {
        return last().json().path("interfaceLanguage").asText(null);
    }

    public List<Layer> layers() {
        List<Layer> layers = new ArrayList<>();
        for (JsonNode layer : last().json().path("layers")) {
            Map<String, String> texts = StreamSupport.stream(iterable(layer.path("texts")).spliterator(), false)
                    .collect(Collectors.toMap(Map.Entry::getKey, entry -> entry.getValue().asText()));
            layers.add(new Layer(layer.path("language").asText(null), texts));
        }
        return layers;
    }

    /** 每個代號依 layers 的順序取第一個有的文字；都沒有時為 null。 */
    public List<String> respondedTexts(List<String> codes) {
        List<Layer> layers = layers();
        return codes.stream()
                .map(code -> layers.stream().map(layer -> layer.texts().get(code)).filter(text -> text != null)
                        .findFirst().orElse(null))
                .toList();
    }

    /** 以新的資料庫連線，每個代號依回應的介面語言、英文、繁體中文的順序取第一個有列的文字。 */
    public List<String> storedTexts(List<String> codes) {
        List<Map<String, String>> translations = List.of(interfaceLanguage(), "en", "zh-Hant").stream()
                .map(database::freshInterfaceTexts).toList();
        return codes.stream()
                .map(code -> translations.stream().map(texts -> texts.get(code)).filter(text -> text != null)
                        .findFirst().orElse(null))
                .toList();
    }

    public static String pluginSettingsCode(String 項目) {
        String code = PLUGIN_SETTINGS_CODES.get(項目);
        if (code == null) {
            throw new IllegalArgumentException("插件設定沒有這個項目：" + 項目);
        }
        return code;
    }

    private static Iterable<Map.Entry<String, JsonNode>> iterable(JsonNode node) {
        return node.properties();
    }
}
