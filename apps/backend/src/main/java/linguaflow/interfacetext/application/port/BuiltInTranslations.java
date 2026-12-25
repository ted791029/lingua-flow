package linguaflow.interfacetext.application.port;

import java.util.List;

import linguaflow.interfacetext.domain.TranslationFile;

/** 產品附上的內建翻譯與這一版產品的版本識別。 */
public interface BuiltInTranslations {

    List<TranslationFile> files();

    /** 版本識別：產品更新後才改變，只重新啟動時維持相同（R-04）。 */
    String release();
}
