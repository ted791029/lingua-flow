package linguaflow.vocabulary.application;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.lookup.application.LookUpDictionary;
import linguaflow.lookup.application.LookUpDictionary.DictionaryLookup;
import linguaflow.vocabulary.domain.VocabularyEntry;
import linguaflow.vocabulary.domain.VocabularyEntryRepository;

/** 在單字庫查看一筆項目的辭典解釋：記有原形時查原形，否則只查項目的文字（R-06）。 */
@Service
public class LookUpVocabularyEntry {

    private final VocabularyEntryRepository repository;
    private final LookUpDictionary lookUpDictionary;

    public LookUpVocabularyEntry(VocabularyEntryRepository repository, LookUpDictionary lookUpDictionary) {
        this.repository = repository;
        this.lookUpDictionary = lookUpDictionary;
    }

    /** @throws EntryNotFoundException 項目已不存在 */
    @Transactional(readOnly = true)
    public DictionaryLookup execute(long entryId, String nativeLanguage) {
        VocabularyEntry entry = repository.findById(entryId).orElseThrow(() -> new EntryNotFoundException(entryId));
        return lookUpDictionary.lookUpRecorded(entry.text(), entry.lemma(), entry.language(), nativeLanguage);
    }
}
