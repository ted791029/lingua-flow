package linguaflow.backend.drivers.modules.設定;

import java.util.HashMap;
import java.util.Map;

import com.fasterxml.jackson.databind.JsonNode;

import org.springframework.boot.test.context.TestComponent;

import io.cucumber.spring.ScenarioScope;
import linguaflow.backend.drivers.shared.ApiDriver;
import linguaflow.backend.drivers.shared.ApiResponse;

/** 設定模組的 API 呼叫，並保存本情境最近一次取得的設定回應。 */
@TestComponent
@ScenarioScope
public class SettingsDriver {

    private final ApiDriver api;
    private ApiResponse lastSettings;
    private ApiResponse settingsBefore;
    private ApiResponse lastChange;

    public SettingsDriver(ApiDriver api) {
        this.api = api;
    }

    /** 設定起點用：先設母語再選學習語言，回應不保存。 */
    public void configure(String nativeLanguage, String learningLanguage) {
        expectOk(api.put("/api/settings/native-language", Map.of("nativeLanguage", nativeLanguage)));
        expectOk(api.put("/api/settings/learning-language", Map.of("learningLanguage", learningLanguage)));
    }

    /** 設定起點用：只設母語，尚未選擇學習語言。 */
    public void configureNativeOnly(String nativeLanguage) {
        expectOk(api.put("/api/settings/native-language", Map.of("nativeLanguage", nativeLanguage)));
    }

    /** 選擇當前學習語言，回應必須是 200。 */
    public void chooseLearningLanguage(String tag) {
        expectOk(api.put("/api/settings/learning-language", Map.of("learningLanguage", tag)));
    }

    /** 在網站改母語：先取得現有設定（網站先載入設定頁），再送出改母語，保存改母語的回應。 */
    public void changeNativeLanguage(String tag) {
        settingsBefore = api.get("/api/settings");
        lastSettings = api.put("/api/settings/native-language", Map.of("nativeLanguage", tag));
        lastChange = lastSettings;
    }

    /** 在網站選擇當前學習語言：先取得現有設定，再送出，保存動作前的設定與這次的回應。 */
    public void chooseLearningLanguageInWebsite(String tag) {
        settingsBefore = api.get("/api/settings");
        lastChange = api.put("/api/settings/learning-language", Map.of("learningLanguage", tag));
        // 與母語是同一種語言時必須被拒絕為 409 language_conflict，其他時候必須接受為 200
        String nativeTag = settingsBefore.json().path("nativeLanguage").asText(null);
        boolean conflict = nativeTag != null && primary(nativeTag).equals(primary(tag));
        if (lastChange.status() != (conflict ? 409 : 200)) {
            throw new IllegalStateException("在網站選擇當前學習語言 " + tag + " 應回應 " + (conflict ? 409 : 200) + "，實際 "
                    + lastChange.status() + "：" + lastChange.body());
        }
    }

    private static String primary(String tag) {
        return tag.split("[-_]")[0].toLowerCase(java.util.Locale.ROOT);
    }

    /** 選擇一種語言的語音：先取得現有設定，再送出，保存動作前的設定與這次的回應；voice 為 null 表示改回自動。 */
    public ApiResponse chooseVoice(String tag, Map<String, String> voice) {
        settingsBefore = api.get("/api/settings");
        Map<String, Object> body = new HashMap<>();
        body.put("language", tag);
        body.put("voice", voice);
        lastChange = api.put("/api/settings/voice", body);
        lastSettings = lastChange;
        return lastChange;
    }

    /** 在網站把當前學習語言改回沒有學習語言：送出 learningLanguage 為 null。 */
    public void clearLearningLanguage() {
        settingsBefore = api.get("/api/settings");
        Map<String, Object> body = new HashMap<>();
        body.put("learningLanguage", null);
        lastChange = api.put("/api/settings/learning-language", body);
    }

    /** 動作前的設定（網站先載入的設定）。 */
    public JsonNode settingsBefore() {
        if (settingsBefore == null) {
            throw new IllegalStateException("本情境尚未在網站更改設定");
        }
        return settingsBefore.json();
    }

    /** 最近一次在網站更改設定的回應。 */
    public ApiResponse lastChange() {
        if (lastChange == null) {
            throw new IllegalStateException("本情境尚未在網站更改設定");
        }
        return lastChange;
    }

    /** 現在的設定。 */
    public ApiResponse currentSettings() {
        return api.get("/api/settings");
    }

    /** 插件重新取得設定，保存回應。 */
    public void fetchSettings() {
        lastSettings = api.get("/api/settings");
    }

    public ApiResponse lastSettings() {
        if (lastSettings == null) {
            throw new IllegalStateException("本情境尚未取得設定回應");
        }
        return lastSettings;
    }

    private static void expectOk(ApiResponse response) {
        if (response.status() != 200) {
            throw new IllegalStateException("建立起點時設定 API 回應 " + response.status() + "：" + response.body());
        }
    }
}
