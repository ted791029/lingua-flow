package linguaflow.lookup.application;

import java.util.List;
import java.util.Locale;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import linguaflow.lookup.domain.Transcription;
import linguaflow.lookup.domain.TranscriptionSource;
import linguaflow.shared.domain.Language;

/** 依內容的語言選標音來源並即時查出；查詢失敗時當作沒有標音，不影響辭典、複習與單字庫。 */
public class Transcriptions {

    private static final Logger log = LoggerFactory.getLogger(Transcriptions.class);

    /** 一種念法，供其他上下文與回應使用；沒有標示時 {@code label} 為 null。 */
    public record Reading(String text, String label) {
    }

    /** 查到的標音，供其他上下文與回應使用（Transcription.yaml）。 */
    public record Found(String kind, List<Reading> readings) {
    }

    private final List<TranscriptionSource> sources;

    public Transcriptions(List<TranscriptionSource> sources) {
        this.sources = List.copyOf(sources);
    }

    public Optional<Transcription> find(String text, Language language) {
        try {
            return sources.stream().filter(source -> source.language().isSameAs(language)).findFirst()
                    .flatMap(source -> source.find(text));
        } catch (RuntimeException e) {
            log.warn("查詢標音失敗，這次不附標音", e);
            return Optional.empty();
        }
    }

    /**
     * 同 {@link #find}，給不直接使用標音領域物件的呼叫端。
     *
     * @throws IllegalArgumentException 語言標籤不合格
     */
    public Optional<Found> lookUp(String text, String language) {
        return find(text, Language.of(language)).map(Transcriptions::toFound);
    }

    private static Found toFound(Transcription transcription) {
        return new Found(code(transcription.getKind()), transcription.getReadings().stream()
                .map(reading -> new Reading(reading.getText(),
                        reading.getLabel().map(Transcriptions::code).orElse(null)))
                .toList());
    }

    private static String code(Enum<?> value) {
        return value.name().toLowerCase(Locale.ROOT);
    }
}
