package linguaflow.settings.adapter;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import linguaflow.settings.application.ChangeNativeLanguage;
import linguaflow.settings.application.ChooseLearningLanguage;
import linguaflow.settings.application.ChooseVoice;
import linguaflow.settings.application.GetSettings;
import linguaflow.settings.domain.Settings;
import linguaflow.settings.domain.VoiceChoice;
import linguaflow.shared.domain.Language;

import com.fasterxml.jackson.databind.JsonNode;

@RestController
@RequestMapping("/api/settings")
class SettingsController {

    record ChosenVoice(String id, String name) {
    }

    record VoiceChoiceResponse(String language, ChosenVoice voice) {
    }

    record SettingsResponse(String nativeLanguage, String learningLanguage, List<VoiceChoiceResponse> voiceChoices) {

        static SettingsResponse of(Settings settings) {
            return new SettingsResponse(
                    settings.nativeLanguage().map(Language::tag).orElse(null),
                    settings.learningLanguage().map(Language::tag).orElse(null),
                    settings.voiceChoices().entrySet().stream()
                            .map(entry -> new VoiceChoiceResponse(entry.getKey(),
                                    new ChosenVoice(entry.getValue().getVoiceId(), entry.getValue().getVoiceName())))
                            .toList());
        }
    }

    record NativeLanguageRequest(String nativeLanguage) {
    }

    record LearningLanguageRequest(String learningLanguage) {
    }

    private final GetSettings getSettings;
    private final ChangeNativeLanguage changeNativeLanguage;
    private final ChooseLearningLanguage chooseLearningLanguage;

    private final ChooseVoice chooseVoice;

    SettingsController(
            GetSettings getSettings,
            ChangeNativeLanguage changeNativeLanguage,
            ChooseLearningLanguage chooseLearningLanguage,
            ChooseVoice chooseVoice) {
        this.chooseVoice = chooseVoice;
        this.getSettings = getSettings;
        this.changeNativeLanguage = changeNativeLanguage;
        this.chooseLearningLanguage = chooseLearningLanguage;
    }

    @GetMapping
    SettingsResponse get() {
        return SettingsResponse.of(getSettings.execute());
    }

    @PutMapping("/native-language")
    SettingsResponse setNativeLanguage(@RequestBody NativeLanguageRequest request) {
        return SettingsResponse.of(changeNativeLanguage.execute(request.nativeLanguage()));
    }

    @PutMapping("/learning-language")
    SettingsResponse setLearningLanguage(@RequestBody LearningLanguageRequest request) {
        return SettingsResponse.of(chooseLearningLanguage.execute(request.learningLanguage()));
    }

    /** 本文要分得出「voice 是 null（改回自動）」與「沒有帶 voice」，所以直接讀 JSON。 */
    @PutMapping("/voice")
    SettingsResponse setVoice(@RequestBody JsonNode request) {
        return SettingsResponse.of(chooseVoice.execute(textOf(request, "language"), choiceOf(request.get("voice"))));
    }

    private static VoiceChoice choiceOf(JsonNode voice) {
        if (voice == null) {
            throw new IllegalArgumentException("缺少 voice");
        }
        return voice.isNull() ? VoiceChoice.automatic() : VoiceChoice.of(textOf(voice, "id"), textOf(voice, "name"));
    }

    private static String textOf(JsonNode node, String field) {
        JsonNode value = node.path(field);
        if (!value.isTextual()) {
            throw new IllegalArgumentException("缺少文字欄位：" + field);
        }
        return value.asText();
    }
}
