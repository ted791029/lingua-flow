package linguaflow.interfacetext.adapter.translationimport;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.SmartInitializingSingleton;
import org.springframework.boot.ApplicationArguments;
import org.springframework.stereotype.Component;

import linguaflow.interfacetext.application.UpdateBuiltInTranslations;

/**
 * 啟動時更新內建翻譯：在資料庫遷移之後、開始接受請求之前執行。失敗時保留原本的翻譯與版本識別，服務照常啟動，下次啟動再試（R-04）。
 */
@Component
class BuiltInTranslationUpdate implements SmartInitializingSingleton {

    private static final Logger log = LoggerFactory.getLogger(BuiltInTranslationUpdate.class);

    private final UpdateBuiltInTranslations updateBuiltInTranslations;
    private final ApplicationArguments arguments;

    BuiltInTranslationUpdate(UpdateBuiltInTranslations updateBuiltInTranslations, ApplicationArguments arguments) {
        this.arguments = arguments;
        this.updateBuiltInTranslations = updateBuiltInTranslations;
    }

    @Override
    public void afterSingletonsInstantiated() {
        // 匯入命令自己先更新一次，更新失敗時不匯入
        if (arguments.containsOption(ImportTranslationCommand.LANGUAGE_OPTION)) {
            return;
        }
        try {
            updateBuiltInTranslations.execute();
        } catch (RuntimeException e) {
            log.error("更新內建的介面翻譯失敗，保留原本的翻譯，下次啟動再試", e);
        }
    }
}
