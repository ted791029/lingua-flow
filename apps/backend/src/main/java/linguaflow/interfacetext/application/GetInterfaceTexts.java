package linguaflow.interfacetext.application;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.interfacetext.domain.InterfaceTexts;
import linguaflow.interfacetext.domain.InterfaceTranslationBook;
import linguaflow.settings.application.GetLanguages;

/** 取得目前母語的介面文字；一次取得的各層文字在同一筆交易中讀出，不會混到匯入到一半的內容。 */
@Service
public class GetInterfaceTexts {

    private final InterfaceTranslationBook book;
    private final GetLanguages getLanguages;

    public GetInterfaceTexts(InterfaceTranslationBook book, GetLanguages getLanguages) {
        this.book = book;
        this.getLanguages = getLanguages;
    }

    @Transactional(readOnly = true)
    public InterfaceTexts execute() {
        return book.textsFor(getLanguages.preference());
    }
}
