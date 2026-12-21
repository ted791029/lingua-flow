package linguaflow.vocabulary.adapter;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import linguaflow.vocabulary.application.CountVocabulary;
import linguaflow.vocabulary.application.CountVocabulary.VocabularyCounts;

@RestController
class VocabularyCountsController {

    record CountsResponse(String language, long total, long mastered, long memorizing) {
    }

    private final CountVocabulary countVocabulary;

    VocabularyCountsController(CountVocabulary countVocabulary) {
        this.countVocabulary = countVocabulary;
    }

    @GetMapping("/api/vocabulary-counts")
    CountsResponse counts() {
        VocabularyCounts result = countVocabulary.execute();
        return new CountsResponse(result.language(), result.counts().total(), result.counts().masteredCount(),
                result.counts().learningCount());
    }
}
