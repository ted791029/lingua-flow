package linguaflow.vocabulary.domain;

/** 單字庫項目的例句，只存原文；識別由小到大為加入順序，尚未保存時為 null。 */
public record ExampleSentence(Long id, String original) {
}
