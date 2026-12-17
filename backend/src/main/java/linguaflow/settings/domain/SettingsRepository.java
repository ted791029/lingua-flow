package linguaflow.settings.domain;

/** 設定的保存；設定只有一份，建立資料表時即存在。 */
public interface SettingsRepository {

    Settings load();

    void save(Settings settings);
}
