package linguaflow.settings.adapter;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import linguaflow.settings.domain.Settings;
import linguaflow.settings.domain.SettingsRepository;
import linguaflow.settings.domain.VoiceChoice;
import linguaflow.shared.domain.Language;

@Repository
class JpaSettingsRepository implements SettingsRepository {

    private final SpringDataSettingsRepository jpa;

    private final JdbcTemplate jdbc;
    private final String voiceTable;

    JpaSettingsRepository(SpringDataSettingsRepository jpa, JdbcTemplate jdbc,
            @Value("${spring.flyway.placeholders.user_schema}") String schema) {
        this.jpa = jpa;
        this.jdbc = jdbc;
        this.voiceTable = schema + ".voice_choices";
    }

    @Override
    public Settings load() {
        SettingsEntity entity = singleRow();
        return new Settings(toCode(entity.getNativeLanguage()), toCode(entity.getLearningLanguage()),
                loadVoiceChoices());
    }

    @Override
    public void saveVoiceChoice(Language language, VoiceChoice choice) {
        if (choice.isAutomatic()) {
            jdbc.update("DELETE FROM " + voiceTable + " WHERE language = ?", language.primary());
            return;
        }
        // 先查再寫時，兩個分頁同時第一次選擇會有一邊撞到主鍵
        jdbc.update("INSERT INTO " + voiceTable + " (language, voice_id, voice_name) VALUES (?, ?, ?) AS chosen"
                + " ON DUPLICATE KEY UPDATE voice_id = chosen.voice_id, voice_name = chosen.voice_name",
                language.primary(), choice.getVoiceId(), choice.getVoiceName());
    }

    private Map<String, VoiceChoice> loadVoiceChoices() {
        Map<String, VoiceChoice> choices = new HashMap<>();
        jdbc.query("SELECT language, voice_id, voice_name FROM " + voiceTable, rows -> {
            choices.put(rows.getString("language"),
                    VoiceChoice.of(rows.getString("voice_id"), rows.getString("voice_name")));
        });
        return choices;
    }

    @Override
    public void save(Settings settings) {
        SettingsEntity entity = singleRow();
        entity.setNativeLanguage(settings.nativeLanguage().map(Language::tag).orElse(null));
        entity.setLearningLanguage(settings.learningLanguage().map(Language::tag).orElse(null));
        jpa.save(entity);
    }

    private SettingsEntity singleRow() {
        return jpa.findById(SettingsEntity.SINGLE_ROW_ID)
                .orElseThrow(() -> new IllegalStateException("settings 缺少唯一的一列（id = 1），遷移沒有執行"));
    }

    private static Language toCode(String tag) {
        return tag == null ? null : Language.of(tag);
    }
}
