package linguaflow.vocabulary.application;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.settings.application.GetLanguages;
import linguaflow.shared.domain.LanguageCode;
import linguaflow.vocabulary.domain.VocabularyEntry;
import linguaflow.vocabulary.domain.VocabularyEntryRepository;

@Service
public class ChangeTranslation {

    private final VocabularyEntryRepository repository;
    private final GetLanguages getLanguages;

    public ChangeTranslation(VocabularyEntryRepository repository, GetLanguages getLanguages) {
        this.repository = repository;
        this.getLanguages = getLanguages;
    }

    /**
     * @throws EntryNotFoundException 項目已不存在
     * @throws BlankTranslationException 翻譯去除前後空白後是空白，翻譯未更改
     */
    @Transactional
    public VocabularyEntry execute(long entryId, String translation) {
        VocabularyEntry entry = repository.findById(entryId).orElseThrow(() -> new EntryNotFoundException(entryId));
        String nativeTag = getLanguages.execute().nativeLanguage().map(LanguageCode::tag).orElse(null);
        if (!entry.changeTranslation(translation, nativeTag)) {
            throw new BlankTranslationException();
        }
        return repository.save(entry);
    }
}
