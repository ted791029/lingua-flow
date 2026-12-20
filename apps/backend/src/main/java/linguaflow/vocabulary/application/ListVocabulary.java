package linguaflow.vocabulary.application;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.settings.application.GetLanguages;
import linguaflow.vocabulary.application.port.VocabularyQuery;
import linguaflow.vocabulary.application.port.VocabularyQuery.Page;
import linguaflow.vocabulary.domain.VocabularyBook;
import linguaflow.vocabulary.domain.VocabularyEntry;
import linguaflow.vocabulary.domain.MasteryStatus;
import linguaflow.vocabulary.domain.EntryType;

/** 列出當前學習語言的單字庫：整份（插件用）與單字或片語其中一類的一頁；尚未選擇學習語言時沒有項目。 */
@Service
public class ListVocabulary {

    private final VocabularyQuery query;
    private final VocabularyBook book;
    private final GetLanguages getLanguages;

    public ListVocabulary(VocabularyQuery query, VocabularyBook book, GetLanguages getLanguages) {
        this.query = query;
        this.book = book;
        this.getLanguages = getLanguages;
    }

    @Transactional(readOnly = true)
    public List<VocabularyEntry> all() {
        return getLanguages.execute().learningLanguage().map(language -> book.markedEntries(language.primary()))
                .orElse(List.of());
    }

    /** 搜尋文字為空白視為沒有帶。 */
    @Transactional(readOnly = true)
    public Page page(EntryType type, MasteryStatus status, String search, int page) {
        if (page < 1) {
            throw new IllegalArgumentException("頁次必須從 1 開始");
        }
        String condition = search == null || search.isBlank() ? null : search;
        return getLanguages.execute().learningLanguage()
                .map(language -> new Page(
                        book.listEntries(language.primary(), type, status, condition, page),
                        book.countEntries(language.primary(), type, status, condition)))
                .orElse(new Page(List.of(), 0));
    }
}
