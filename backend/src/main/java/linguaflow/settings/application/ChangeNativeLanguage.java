package linguaflow.settings.application;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.settings.domain.Settings;
import linguaflow.settings.domain.SettingsRepository;
import linguaflow.shared.domain.LanguageCode;

@Service
public class ChangeNativeLanguage {

    private final SettingsRepository repository;

    public ChangeNativeLanguage(SettingsRepository repository) {
        this.repository = repository;
    }

    /** @throws IllegalArgumentException 語言標籤不合格 */
    @Transactional
    public Settings execute(String tag) {
        LanguageCode language = LanguageCode.of(tag);
        Settings settings = repository.load();
        if (!settings.setNativeLanguage(language)) {
            throw new LanguageConflictException("母語不能與學習語言相同：" + tag);
        }
        repository.save(settings);
        return settings;
    }
}
