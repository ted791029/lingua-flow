package linguaflow.lookup.domain;

import java.util.ArrayList;
import java.util.List;

/**
 * 請 AI 解釋時附上的上下文：顯示句所屬的字幕句與它前、後各一個字幕句（沒有時為 null）。
 * 只送到外部 AI 服務，不保存（20261218-234241/R-02）。
 */
public record ExplanationContext(String previousSentence, String subtitleSentence, String nextSentence) {

    /** 上下文合計超過這個字元數時，只保留所屬的字幕句。 */
    static final int MAX_CHARACTERS = 1000;

    public ExplanationContext {
        if (subtitleSentence == null || subtitleSentence.isBlank()) {
            throw new IllegalArgumentException("上下文必須有所屬的字幕句");
        }
        previousSentence = blankToNull(previousSentence);
        nextSentence = blankToNull(nextSentence);
    }

    /** 依時間排列要送給 AI 的字幕句；合計超過上限時只有所屬的字幕句。 */
    public List<String> getSentences() {
        List<String> sentences = new ArrayList<>();
        if (previousSentence != null) {
            sentences.add(previousSentence);
        }
        sentences.add(subtitleSentence);
        if (nextSentence != null) {
            sentences.add(nextSentence);
        }
        int total = sentences.stream().mapToInt(String::length).sum();
        return total > MAX_CHARACTERS ? List.of(subtitleSentence) : List.copyOf(sentences);
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value;
    }
}
