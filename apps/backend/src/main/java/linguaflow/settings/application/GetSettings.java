package linguaflow.settings.application;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.settings.domain.Settings;
import linguaflow.settings.domain.SettingsRepository;

@Service
public class GetSettings {

    private final SettingsRepository repository;

    public GetSettings(SettingsRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public Settings execute() {
        return repository.load();
    }
}
