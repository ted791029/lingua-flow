package linguaflow.vocabulary.application;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.vocabulary.domain.VocabularyEntry;
import linguaflow.vocabulary.domain.VocabularyEntryRepository;
import linguaflow.vocabulary.domain.MasteryStatus;

/** 切換單字庫項目的狀態；已經是該狀態時同樣成功。插件的解釋面板帶這次的顯示句，是否存為例句由項目決定。 */
@Service
public class ChangeStatus {

    private final VocabularyEntryRepository repository;

    public ChangeStatus(VocabularyEntryRepository repository) {
        this.repository = repository;
    }

    /** @throws EntryNotFoundException 項目已不存在 */
    @Transactional
    public VocabularyEntry execute(long entryId, MasteryStatus status, String sentence, boolean autoTranslated) {
        VocabularyEntry entry = repository.findById(entryId).orElseThrow(() -> new EntryNotFoundException(entryId));
        entry.switchStatus(status, sentence, autoTranslated);
        return repository.save(entry);
    }
}
