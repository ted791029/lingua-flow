package linguaflow.settings.adapter;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import linguaflow.settings.application.ChangeNativeLanguage;
import linguaflow.settings.application.ChooseLearningLanguage;
import linguaflow.settings.application.GetSettings;
import linguaflow.settings.domain.Settings;
import linguaflow.shared.domain.LanguageCode;

@RestController
@RequestMapping("/api/settings")
class SettingsController {

    record SettingsResponse(String nativeLanguage, String learningLanguage) {

        static SettingsResponse of(Settings settings) {
            return new SettingsResponse(
                    settings.nativeLanguage().map(LanguageCode::tag).orElse(null),
                    settings.learningLanguage().map(LanguageCode::tag).orElse(null));
        }
    }

    record NativeLanguageRequest(String nativeLanguage) {
    }

    record LearningLanguageRequest(String learningLanguage) {
    }

    private final GetSettings getSettings;
    private final ChangeNativeLanguage changeNativeLanguage;
    private final ChooseLearningLanguage chooseLearningLanguage;

    SettingsController(
            GetSettings getSettings,
            ChangeNativeLanguage changeNativeLanguage,
            ChooseLearningLanguage chooseLearningLanguage) {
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
}
