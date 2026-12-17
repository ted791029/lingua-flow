package linguaflow.settings.adapter;

import org.springframework.stereotype.Repository;

import linguaflow.settings.domain.Settings;
import linguaflow.settings.domain.SettingsRepository;
import linguaflow.shared.domain.LanguageCode;

@Repository
class JpaSettingsRepository implements SettingsRepository {

    private final SpringDataSettingsRepository jpa;

    JpaSettingsRepository(SpringDataSettingsRepository jpa) {
        this.jpa = jpa;
    }

    @Override
    public Settings load() {
        SettingsEntity entity = singleRow();
        return new Settings(toCode(entity.getNativeLanguage()), toCode(entity.getLearningLanguage()));
    }

    @Override
    public void save(Settings settings) {
        SettingsEntity entity = singleRow();
        entity.setNativeLanguage(settings.nativeLanguage().map(LanguageCode::tag).orElse(null));
        entity.setLearningLanguage(settings.learningLanguage().map(LanguageCode::tag).orElse(null));
        jpa.save(entity);
    }

    private SettingsEntity singleRow() {
        return jpa.findById(SettingsEntity.SINGLE_ROW_ID)
                .orElseThrow(() -> new IllegalStateException("settings 缺少唯一的一列（id = 1），遷移沒有執行"));
    }

    private static LanguageCode toCode(String tag) {
        return tag == null ? null : LanguageCode.of(tag);
    }
}
