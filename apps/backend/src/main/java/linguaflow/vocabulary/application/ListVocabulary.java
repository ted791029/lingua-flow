package linguaflow.vocabulary.application;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.settings.application.GetLanguages;
import linguaflow.vocabulary.application.port.VocabularyQuery;
import linguaflow.vocabulary.application.port.VocabularyQuery.Page;
import linguaflow.vocabulary.domain.VocabularyEntry;
import linguaflow.vocabulary.domain.VocabularyStatus;
import linguaflow.vocabulary.domain.VocabularyType;

/** 列出當前學習語言的單字庫：整份（插件用）與單字或片語其中一類的一頁；尚未選擇學習語言時沒有項目。 */
@Service
public class ListVocabulary {

    private final VocabularyQuery query;
    private final GetLanguages getLanguages;

    public ListVocabulary(VocabularyQuery query, GetLanguages getLanguages) {
        this.query = query;
        this.getLanguages = getLanguages;
    }

    @Transactional(readOnly = true)
    public List<VocabularyEntry> all() {
        return getLanguages.execute().learningLanguage().map(language -> query.all(language.primary()))
                .orElse(List.of());
    }

    /** 搜尋文字為空白視為沒有帶。 */
    @Transactional(readOnly = true)
    public Page page(VocabularyType type, VocabularyStatus status, String search, int page) {
        if (page < 1) {
            throw new IllegalArgumentException("頁次必須從 1 開始");
        }
        String condition = search == null || search.isBlank() ? null : search;
        return getLanguages.execute().learningLanguage()
                .map(language -> query.page(language.primary(), type, status, condition, page))
                .orElse(new Page(List.of(), 0));
    }
}
