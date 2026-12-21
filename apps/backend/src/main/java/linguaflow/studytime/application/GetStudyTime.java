package linguaflow.studytime.application;

import java.time.LocalDate;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.settings.application.GetLanguages;
import linguaflow.studytime.application.port.StudyTimeQuery;
import linguaflow.studytime.application.port.StudyTimeQuery.Summary;

/** 當前學習語言在一段期間的學習時間與全部紀錄的總學習時數；尚未選擇學習語言時沒有紀錄、長度為 0。 */
@Service
public class GetStudyTime {

    /** 期間的學習時間與它所屬的語言（尚未選擇學習語言時為 null）。 */
    public record StudyTime(LocalDate from, LocalDate to, String language, Summary summary, long totalDurationMs) {
    }

    private final StudyTimeQuery query;
    private final GetLanguages getLanguages;

    public GetStudyTime(StudyTimeQuery query, GetLanguages getLanguages) {
        this.query = query;
        this.getLanguages = getLanguages;
    }

    /** @throws IllegalArgumentException 結束日早於起始日 */
    @Transactional(readOnly = true)
    public StudyTime execute(LocalDate from, LocalDate to) {
        if (to.isBefore(from)) {
            throw new IllegalArgumentException("期間的最後一天不能早於第一天");
        }
        return getLanguages.execute().learningLanguage()
                .map(language -> new StudyTime(from, to, language.primary(),
                        query.summarize(language.primary(), from, to), query.total(language.primary())))
                .orElse(new StudyTime(from, to, null, new Summary(false, 0), 0));
    }
}
