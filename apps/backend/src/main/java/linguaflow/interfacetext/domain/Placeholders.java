package linguaflow.interfacetext.domain;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * 一段介面文字的變動內容：全部的名稱，以及其中依數量改變寫法（單複數）的名稱。
 *
 * @param names   變動內容的名稱
 * @param plurals 使用單複數寫法的名稱，是 {@code names} 的一部分
 */
public record Placeholders(Set<String> names, Set<String> plurals) {

    /** 只有數量可以使用單複數，每種語言自己決定要不要分（R-01）。 */
    private static final String COUNT = "count";

    public Placeholders {
        names = Set.copyOf(names);
        plurals = Set.copyOf(plurals);
    }

    /** 名稱完全相同，而且沒有把數量以外的內容寫成單複數。 */
    public boolean matches(Placeholders original) {
        return names.equals(original.names) && hasOnlyCountAsPlural();
    }

    /** 說明和原文不同的名稱。 */
    String differenceFrom(Placeholders original) {
        List<String> differences = new ArrayList<>();
        String missing = listExcept(original.names, names);
        String extra = listExcept(names, original.names);
        String plural = listExcept(plurals, Set.of(COUNT));
        if (!missing.isEmpty()) {
            differences.add("缺少 " + missing);
        }
        if (!extra.isEmpty()) {
            differences.add("多了 " + extra);
        }
        if (!plural.isEmpty()) {
            differences.add(plural + " 不能依數量改變寫法");
        }
        return "變動內容和原文不同，" + String.join("；", differences);
    }

    private static String listExcept(Set<String> names, Set<String> excluded) {
        return names.stream().filter(name -> !excluded.contains(name)).sorted().collect(Collectors.joining("、"));
    }

    boolean hasOnlyCountAsPlural() {
        return plurals.stream().allMatch(COUNT::equals);
    }
}
