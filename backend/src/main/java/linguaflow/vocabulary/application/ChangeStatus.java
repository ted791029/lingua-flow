package linguaflow.vocabulary.application;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.vocabulary.domain.VocabularyEntry;
import linguaflow.vocabulary.domain.VocabularyEntryRepository;
import linguaflow.vocabulary.domain.VocabularyStatus;

/** 切換單字庫項目的狀態；已經是該狀態時同樣成功。 */
@Service
public class ChangeStatus {

    private final VocabularyEntryRepository repository;

    public ChangeStatus(VocabularyEntryRepository repository) {
        this.repository = repository;
    }

    /** @throws EntryNotFoundException 項目已不存在 */
    @Transactional
    public VocabularyEntry execute(long entryId, VocabularyStatus status) {
        VocabularyEntry entry = repository.findById(entryId).orElseThrow(() -> new EntryNotFoundException(entryId));
        entry.changeStatus(status);
        return repository.save(entry);
    }
}
