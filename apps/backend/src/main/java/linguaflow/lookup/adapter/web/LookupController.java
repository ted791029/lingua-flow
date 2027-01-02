package linguaflow.lookup.adapter.web;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import linguaflow.lookup.application.ExplanationQuery;
import linguaflow.lookup.application.ExplanationQuery.DictionaryLookup;
import linguaflow.lookup.application.ExplanationQuery.Sense;
import linguaflow.lookup.application.Transcriptions;
import linguaflow.lookup.domain.ExplanationContext;

@RestController
class LookupController {

    record DictionaryLookupResponse(String result, String lemma, List<Sense> senses, String translationToSave) {

        static DictionaryLookupResponse of(DictionaryLookup lookup) {
            return new DictionaryLookupResponse(lookup.result(), lookup.lemma(), lookup.senses(),
                    lookup.translationToSave());
        }
    }

    record ContextRequest(String previousSentence, String subtitleSentence, String nextSentence) {
    }

    record ExplanationRequest(String text, String sentence, String language, String nativeLanguage,
            ContextRequest context) {
    }

    record ExplanationResponse(String explanation) {
    }

    /** 沒有標音時 {@code transcription} 為 null。 */
    record TranscriptionResponse(Transcriptions.Found transcription) {
    }

    private final ExplanationQuery explanationQuery;
    private final Transcriptions transcriptions;

    LookupController(ExplanationQuery explanationQuery, Transcriptions transcriptions) {
        this.explanationQuery = explanationQuery;
        this.transcriptions = transcriptions;
    }

    @GetMapping("/api/transcription")
    TranscriptionResponse transcription(@RequestParam String text, @RequestParam String language) {
        if (text.isBlank()) {
            throw new IllegalArgumentException("取得標音的內容不合格");
        }
        return new TranscriptionResponse(transcriptions.lookUp(text, language).orElse(null));
    }

    @GetMapping("/api/dictionary")
    DictionaryLookupResponse lookUp(
            @RequestParam String text,
            @RequestParam String type,
            @RequestParam String language,
            @RequestParam String nativeLanguage) {
        if (text.isBlank() || !("word".equals(type) || "phrase".equals(type))) {
            throw new IllegalArgumentException("查詢辭典的內容不合格");
        }
        return DictionaryLookupResponse.of(explanationQuery.lookUp(text, type, language, nativeLanguage));
    }

    @PostMapping("/api/explanations")
    ExplanationResponse explain(@RequestBody ExplanationRequest request) {
        ExplanationContext context = request.context() == null ? null
                : new ExplanationContext(request.context().previousSentence(),
                        request.context().subtitleSentence(), request.context().nextSentence());
        return new ExplanationResponse(explanationQuery.askAi(request.text(), request.sentence(), context,
                request.language(), request.nativeLanguage()).text());
    }
}
