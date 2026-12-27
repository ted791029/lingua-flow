package linguaflow.vocabulary.adapter;

import java.util.List;

import linguaflow.vocabulary.domain.ExampleSentence;
import linguaflow.vocabulary.domain.VocabularyEntry;

/** 一筆單字庫項目與它的翻譯、例句（VocabularyEntryDetail.yaml）。 */
public record EntryDetailResponse(long id, String text, String type, String language, String translation,
        String translationLanguage, String lemma, String status, List<Example> examples) {

    public record Example(long id, String original) {

        static Example of(ExampleSentence example) {
            return new Example(example.id(), example.original());
        }
    }

    public static EntryDetailResponse of(VocabularyEntry entry) {
        return new EntryDetailResponse(entry.id(), entry.text(), entry.type().value(), entry.language(),
                entry.translation(), entry.translationLanguage(), entry.lemma(), entry.status().value(),
                entry.examples().stream().map(Example::of).toList());
    }
}
