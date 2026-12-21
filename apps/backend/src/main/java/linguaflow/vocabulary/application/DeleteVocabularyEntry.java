package linguaflow.vocabulary.application;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.vocabulary.domain.VocabularyBook;
import linguaflow.vocabulary.domain.VocabularyEntryRepository;

/** 刪除單字庫項目與它的例句；已經不存在時同樣成功。 */
@Service
public class DeleteVocabularyEntry {

    private final VocabularyEntryRepository repository;
    private final VocabularyBook book;

    public DeleteVocabularyEntry(VocabularyEntryRepository repository, VocabularyBook book) {
        this.repository = repository;
        this.book = book;
    }

    @Transactional
    public void execute(long entryId) {
        repository.findById(entryId).ifPresent(book::remove);
    }
}
