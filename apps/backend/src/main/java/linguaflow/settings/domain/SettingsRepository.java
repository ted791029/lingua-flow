package linguaflow.settings.domain;

import linguaflow.shared.domain.Language;

/** 設定的保存；設定只有一份，建立資料表時即存在。母語與學習語言、語音的選擇分開寫入。 */
public interface SettingsRepository {

    Settings load();

    /** 只保存母語與當前學習語言，不寫語音的選擇。 */
    void save(Settings settings);

    /** 只保存一種語言的語音選擇：一次寫入完成沒有就新增、有就改；「自動」時刪除，本來就沒有也成功。 */
    void saveVoiceChoice(Language language, VoiceChoice choice);
}
