package linguaflow.lookup.adapter.transcription.kk;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.SmartInitializingSingleton;
import org.springframework.boot.ApplicationArguments;
import org.springframework.stereotype.Component;

/**
 * 啟動時更新英文標音：在資料庫遷移之後、開始接受請求之前執行。失敗時保留原本的標音，服務照常啟動，下次啟動再試（R-02）。
 */
@Component
class KkTranscriptionUpdate implements SmartInitializingSingleton {

    private static final Logger log = LoggerFactory.getLogger(KkTranscriptionUpdate.class);

    private final KkTranscriptionSource source;
    private final ApplicationArguments arguments;

    KkTranscriptionUpdate(KkTranscriptionSource source, ApplicationArguments arguments) {
        this.source = source;
        this.arguments = arguments;
    }

    @Override
    public void afterSingletonsInstantiated() {
        // 一次性的匯入命令不提供查詢，不必等標音寫完
        if (arguments.getOptionNames().stream().anyMatch(option -> option.startsWith("import-"))) {
            return;
        }
        try {
            source.updateIfChanged();
        } catch (RuntimeException e) {
            log.error("更新英文標音失敗，保留原本的標音，下次啟動再試", e);
        }
    }
}
