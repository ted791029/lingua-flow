package linguaflow.settings.application;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.settings.domain.Settings;
import linguaflow.settings.domain.SettingsRepository;
import linguaflow.shared.domain.LanguageCode;

@Service
public class ChooseLearningLanguage {

    private final SettingsRepository repository;

    public ChooseLearningLanguage(SettingsRepository repository) {
        this.repository = repository;
    }

    /** @throws IllegalArgumentException 語言標籤不合格 */
    @Transactional
    public Settings execute(String tag) {
        if (tag == null) {
            throw new IllegalArgumentException("學習語言不能改回沒有學習語言");
        }
        LanguageCode language = LanguageCode.of(tag);
        Settings settings = repository.load();
        if (!settings.chooseLearningLanguage(language)) {
            throw new LanguageConflictException("學習語言不能與母語相同：" + tag);
        }
        repository.save(settings);
        return settings;
    }
}
