package linguaflow.vocabulary.domain;

/** 一種語言的詞彙量：單字與片語各算一筆；總數是已熟練與記憶中的合計。 */
public record VocabularySize(long total, long masteredCount, long learningCount) {
}
