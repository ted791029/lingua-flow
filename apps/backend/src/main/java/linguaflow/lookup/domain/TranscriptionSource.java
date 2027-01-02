package linguaflow.lookup.domain;

import java.util.Optional;

import linguaflow.shared.domain.Language;

/** 一種語言的標音來源；沒有來源的語言就是沒有標音。 */
public interface TranscriptionSource {

    Language language();

    /** 文字的標音；查不到或不需要標音時為空。 */
    Optional<Transcription> find(String text);
}
