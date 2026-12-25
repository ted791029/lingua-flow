package linguaflow.interfacetext.domain;

import java.util.List;

/** 匯入一份翻譯檔的結果：有不能匯入的原因時沒有匯入，否則列出缺少與略過的代號。 */
public final class TranslationImportResult {

    private final List<String> problems;
    private final List<String> missingCodes;
    private final List<String> unusedCodes;

    private TranslationImportResult(List<String> problems, List<String> missingCodes, List<String> unusedCodes) {
        this.problems = List.copyOf(problems);
        this.missingCodes = List.copyOf(missingCodes);
        this.unusedCodes = List.copyOf(unusedCodes);
    }

    static TranslationImportResult imported(List<String> missingCodes, List<String> unusedCodes) {
        return new TranslationImportResult(List.of(), missingCodes, unusedCodes);
    }

    static TranslationImportResult rejected(List<String> problems) {
        return new TranslationImportResult(problems, List.of(), List.of());
    }

    /** 沒有不能匯入的原因。 */
    public boolean isImported() {
        return problems.isEmpty();
    }

    public List<String> getProblems() {
        return problems;
    }

    public List<String> getMissingCodes() {
        return missingCodes;
    }

    public List<String> getUnusedCodes() {
        return unusedCodes;
    }
}
