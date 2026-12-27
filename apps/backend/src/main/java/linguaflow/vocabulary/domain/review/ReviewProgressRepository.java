package linguaflow.vocabulary.domain.review;

import java.util.Collection;
import java.util.Map;
import java.util.Optional;

/** 複習進度的保存位置。 */
public interface ReviewProgressRepository {

    Optional<ReviewProgress> findByEntryId(long entryId);

    /** 這些項目中有進度的，以項目識別為鍵。 */
    Map<Long, ReviewProgress> findByEntryIds(Collection<Long> entryIds);

    /** 新增，或取代同一項目原有的進度。 */
    void save(ReviewProgress progress);

    /** 沒有進度時不做事。 */
    void deleteByEntryId(long entryId);
}
