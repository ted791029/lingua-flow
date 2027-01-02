package linguaflow.lookup.domain;

import java.util.Objects;
import java.util.Optional;

/** 一種念法：標音本身（不含方括號）與它的時態或詞性；分不出來時沒有標示。 */
public final class TranscriptionReading {

    private final String text;
    private final TranscriptionLabel label;

    /** @param label 沒有標示時為 null */
    public TranscriptionReading(String text, TranscriptionLabel label) {
        this.text = Objects.requireNonNull(text, "text");
        this.label = label;
    }

    public String getText() {
        return text;
    }

    public Optional<TranscriptionLabel> getLabel() {
        return Optional.ofNullable(label);
    }
}
