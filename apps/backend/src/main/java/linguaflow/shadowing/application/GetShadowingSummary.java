package linguaflow.shadowing.application;

import java.time.LocalDate;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.settings.application.GetLanguages;
import linguaflow.shadowing.application.port.ShadowingHistory;

/** 當前學習語言在一段期間的跟讀句數與總跟讀句數；尚未選擇學習語言時沒有語言、句數都是 0。 */
@Service
public class GetShadowingSummary {

    /** 期間的跟讀句數與它所屬的語言（尚未選擇學習語言時為 null）。 */
    public record ShadowingSummary(LocalDate from, LocalDate to, String language, long count, long totalCount) {
    }

    private final ShadowingHistory history;
    private final GetLanguages getLanguages;

    public GetShadowingSummary(ShadowingHistory history, GetLanguages getLanguages) {
        this.history = history;
        this.getLanguages = getLanguages;
    }

    /** @throws IllegalArgumentException 結束日早於起始日 */
    @Transactional(readOnly = true)
    public ShadowingSummary execute(LocalDate from, LocalDate to) {
        if (to.isBefore(from)) {
            throw new IllegalArgumentException("期間的最後一天不能早於第一天");
        }
        return getLanguages.execute().learningLanguage()
                .map(language -> new ShadowingSummary(from, to, language.primary(),
                        history.countIn(language.primary(), from, to), history.totalCount(language.primary())))
                .orElse(new ShadowingSummary(from, to, null, 0, 0));
    }
}
