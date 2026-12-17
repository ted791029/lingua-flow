package linguaflow.settings.application;

import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.settings.domain.Settings;
import linguaflow.settings.domain.SettingsRepository;
import linguaflow.shared.domain.LanguageCode;

/** 提供給其他上下文讀取目前的母語與當前學習語言，其他上下文不直接使用設定的 domain。 */
@Service
public class GetLanguages {

    /** 目前的母語（完整標籤）與當前學習語言（主語言子標籤）；尚未設定時為空。 */
    public record Languages(Optional<LanguageCode> nativeLanguage, Optional<LanguageCode> learningLanguage) {
    }

    private final SettingsRepository repository;

    public GetLanguages(SettingsRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public Languages execute() {
        Settings settings = repository.load();
        return new Languages(settings.nativeLanguage(), settings.learningLanguage());
    }
}
