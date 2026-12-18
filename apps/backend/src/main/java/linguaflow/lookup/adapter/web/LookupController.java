package linguaflow.lookup.adapter.web;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import linguaflow.lookup.application.LookUpDictionary;
import linguaflow.lookup.application.LookUpDictionary.DictionaryLookup;
import linguaflow.lookup.application.LookUpDictionary.Sense;
import linguaflow.lookup.application.RequestAiExplanation;

@RestController
class LookupController {

    record DictionaryLookupResponse(String result, String lemma, String phonetic, List<Sense> senses,
            String translationToSave) {

        static DictionaryLookupResponse of(DictionaryLookup lookup) {
            return new DictionaryLookupResponse(lookup.result(), lookup.lemma(), lookup.phonetic(), lookup.senses(),
                    lookup.translationToSave());
        }
    }

    record ExplanationRequest(String text, String sentence, String language, String nativeLanguage) {
    }

    record ExplanationResponse(String explanation) {
    }

    private final LookUpDictionary lookUpDictionary;
    private final RequestAiExplanation requestAiExplanation;

    LookupController(LookUpDictionary lookUpDictionary, RequestAiExplanation requestAiExplanation) {
        this.lookUpDictionary = lookUpDictionary;
        this.requestAiExplanation = requestAiExplanation;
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
        return DictionaryLookupResponse.of(lookUpDictionary.lookUp(text, type, language, nativeLanguage));
    }

    @PostMapping("/api/explanations")
    ExplanationResponse explain(@RequestBody ExplanationRequest request) {
        return new ExplanationResponse(requestAiExplanation.execute(request.text(), request.sentence(),
                request.language(), request.nativeLanguage()));
    }
}
