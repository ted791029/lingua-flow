package linguaflow.lookup.domain;

import java.util.List;
import java.util.Objects;

/** 一個單字或片語的標音：一種以上的念法，依顯示的順序排列。不屬於使用者的資料。 */
public final class Transcription {

    private final TranscriptionKind kind;
    private final List<TranscriptionReading> readings;

    public Transcription(TranscriptionKind kind, List<TranscriptionReading> readings) {
        this.kind = Objects.requireNonNull(kind, "kind");
        this.readings = List.copyOf(readings);
        if (this.readings.isEmpty()) {
            throw new IllegalArgumentException("標音至少要有一種念法");
        }
    }

    public List<TranscriptionReading> getReadings() {
        return readings;
    }

    public TranscriptionKind getKind() {
        return kind;
    }
}
