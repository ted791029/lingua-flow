package linguaflow.vocabulary.application;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.vocabulary.domain.VocabularyEntryRepository;

/** 刪除單字庫項目與它的例句；已經不存在時同樣成功。 */
@Service
public class DeleteVocabularyEntry {

    private final VocabularyEntryRepository repository;

    public DeleteVocabularyEntry(VocabularyEntryRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public void execute(long entryId) {
        repository.deleteById(entryId);
    }
}
