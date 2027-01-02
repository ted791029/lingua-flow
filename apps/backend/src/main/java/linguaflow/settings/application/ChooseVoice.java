package linguaflow.settings.application;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.settings.domain.Settings;
import linguaflow.settings.domain.SettingsRepository;
import linguaflow.settings.domain.VoiceChoice;
import linguaflow.shared.domain.Language;

/** 選擇一種學習語言的語音，回傳更改後的設定；語言不必是當前學習語言。 */
@Service
public class ChooseVoice {

    private final SettingsRepository repository;

    public ChooseVoice(SettingsRepository repository) {
        this.repository = repository;
    }

    /**
     * 只寫這種語言的語音選擇，寫入不依讀到的內容決定。隔離等級用 READ COMMITTED：寫入後重新讀取時
     * 不沿用寫入前的快照，刪除本來就沒有的列也不會鎖住間隙。
     *
     * @throws IllegalArgumentException 語言標籤不合格
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Settings execute(String tag, VoiceChoice choice) {
        Language language = Language.of(tag);
        Settings settings = repository.load();
        settings.chooseVoice(language, choice);
        repository.saveVoiceChoice(language, settings.voiceChoiceFor(language));
        return repository.load();
    }
}
