package linguaflow.interfacetext.application;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.interfacetext.domain.InterfaceTranslationBook;
import linguaflow.interfacetext.domain.TranslationFile;
import linguaflow.interfacetext.domain.TranslationImportResult;

/** 匯入一種語言的翻譯檔；檢查與整份取代在同一筆交易，失敗或中斷時原本的翻譯不變（NFR-002）。 */
@Service
public class ImportTranslation {

    private final InterfaceTranslationBook book;

    public ImportTranslation(InterfaceTranslationBook book) {
        this.book = book;
    }

    @Transactional
    public TranslationImportResult execute(TranslationFile file) {
        return book.importTranslation(file);
    }
}
