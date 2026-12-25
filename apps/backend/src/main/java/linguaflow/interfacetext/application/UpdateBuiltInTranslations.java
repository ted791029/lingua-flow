package linguaflow.interfacetext.application;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.interfacetext.application.port.BuiltInTranslations;
import linguaflow.interfacetext.domain.InterfaceTranslationBook;

/** 更新產品後，以新版附上的翻譯覆蓋內建語言；5 種語言與版本識別在同一筆交易寫入（R-04）。 */
@Service
public class UpdateBuiltInTranslations {

    private final InterfaceTranslationBook book;
    private final BuiltInTranslations builtIns;

    public UpdateBuiltInTranslations(InterfaceTranslationBook book, BuiltInTranslations builtIns) {
        this.book = book;
        this.builtIns = builtIns;
    }

    @Transactional
    public void execute() {
        book.updateBuiltIns(builtIns.files(), builtIns.release());
    }
}
