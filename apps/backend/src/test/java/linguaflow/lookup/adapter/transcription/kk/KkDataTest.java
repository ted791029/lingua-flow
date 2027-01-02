package linguaflow.lookup.adapter.transcription.kk;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import org.junit.jupiter.api.Test;

import linguaflow.lookup.domain.TranscriptionLabel;

/**
 * 產品附上的標示檔與更正清單符合 R-01 的條件（20261230-233556/R-01）。直接讀 src/main 的檔，不經類別路徑，
 * 才不會讀到測試用的同名檔。
 */
class KkDataTest {

    private static final String MAIN = "src/main/resources/transcription/";
    private static final Pattern CORRECTED = Pattern.compile("# 更正：(\\S+?)、(\\w+)、([A-Z0-9 ]+) → ([A-Z0-9 ]+)；.+");
    private static final Pattern ADDED = Pattern.compile("# 補上：(\\S+?)、(\\w+)");

    private final Map<String, List<String>> cmudict = TranscriptionFiles.pronunciations(read(MAIN + "cmudict.dict"));
    private final List<String> heteronyms = read(MAIN + "heteronyms.txt").lines().toList();
    private final List<String[]> rows = rows(heteronyms);
    private final List<String[]> corrections = rows(read(MAIN + "corrections.txt").lines().toList());
    private final List<String[]> variants =
            rows(read("src/test/resources/transcription/accepted-variants.tsv").lines().toList());

    /** 檔頭的更正：單字與標示 → 原本與更正後的念法。 */
    private Map<String, String[]> correctedRows() {
        Map<String, String[]> corrected = new LinkedHashMap<>();
        heteronyms.stream().filter(line -> line.startsWith("# 更正：") && !line.contains("單字、標示"))
                .forEach(line -> {
                    Matcher match = CORRECTED.matcher(line);
                    assertThat(match.matches()).as(line).isTrue();
                    corrected.put(match.group(1) + " " + match.group(2), new String[] {match.group(3), match.group(4)});
                });
        return corrected;
    }

    private List<String> addedRows() {
        return heteronyms.stream().map(ADDED::matcher).filter(Matcher::matches)
                .map(match -> match.group(1) + " " + match.group(2))
                .filter(added -> !added.startsWith("單字"))
                .toList();
    }

    /** 「找得到」依 R-01 的比對規則（見 {@link #matchKey}）。 */
    @Test
    void everyLabelledRowIsValidAndHasASource() {
        Map<String, String[]> corrected = correctedRows();
        List<String> added = addedRows();
        List<String> problems = new ArrayList<>();
        for (String[] row : rows) {
            String line = String.join(" ", row);
            if (row.length != 3) {
                problems.add("不是三欄：" + line);
                continue;
            }
            TranscriptionLabel.valueOf(row[1].toUpperCase(java.util.Locale.ROOT));
            assertThat(ArpabetToKk.convert(row[2])).as(line).isNotBlank();
            String key = row[0] + " " + row[1];
            if (corrected.containsKey(key)) {
                if (!corrected.get(key)[1].equals(row[2])) {
                    problems.add("和更正清單不同：" + line);
                }
            } else if (!added.contains(key) && cmudict.getOrDefault(row[0], List.of()).stream()
                    .noneMatch(found -> matchKey(found).equals(matchKey(row[2])))) {
                problems.add("念法沒有來源：" + line);
            }
        }
        List<String> keys = rows.stream().map(row -> row[0] + " " + row[1]).toList();
        assertThat(keys).doesNotHaveDuplicates().containsAll(added).containsAll(corrected.keySet());
        corrected.forEach((key, pronunciations) -> assertThat(cmudict.get(key.split(" ")[0]))
                .as(key).contains(pronunciations[0]));
        assertThat(problems).isEmpty();
    }

    @Test
    void labelsOfOneWordReadDifferently() {
        assertThat(rows.stream().collect(Collectors.groupingBy(row -> row[0])).entrySet())
                .allSatisfy(word -> assertThat(word.getValue().stream().map(row -> matchKey(row[2])).toList())
                        .as(word.getKey()).hasSizeGreaterThan(1).doesNotHaveDuplicates());
    }

    @Test
    void everyCmudictPronunciationBelongsToALabel() {
        Map<String, String[]> corrected = correctedRows();
        List<String> problems = new ArrayList<>();
        rows.stream().map(row -> row[0]).distinct().forEach(word -> {
            Set<String> covered = rows.stream().filter(row -> row[0].equals(word))
                    .map(row -> matchKey(row[2])).collect(Collectors.toSet());
            corrected.forEach((key, pronunciations) -> {
                if (key.startsWith(word + " ")) {
                    covered.add(matchKey(pronunciations[0]));
                }
            });
            variants.stream().filter(variant -> variant[0].equals(word))
                    .forEach(variant -> covered.add(matchKey(variant[2])));
            cmudict.get(word).stream().filter(pronunciation -> !covered.contains(matchKey(pronunciation)))
                    .forEach(pronunciation -> problems.add(word + " " + pronunciation));
        });
        assertThat(problems).isEmpty();
    }

    @Test
    void acceptedVariantsStillMatchTheData() {
        Set<String> keys = rows.stream().map(row -> row[0] + " " + row[1]).collect(Collectors.toSet());
        assertThat(variants).allSatisfy(variant -> {
            assertThat(keys).contains(variant[0] + " " + variant[1]);
            assertThat(cmudict.get(variant[0])).as(variant[0]).contains(variant[2]);
        });
    }

    @Test
    void inflectionsAndCorrectedReadingsAreLabelled() {
        assertThat(rows.stream().map(row -> String.join(" ", row)).toList()).contains(
                "records noun R EH1 K ER0 D Z", "records verb R IH0 K AO1 R D Z",
                "uses noun Y UW1 S IH0 Z", "uses verb Y UW1 Z IH0 Z",
                "refuse noun R EH1 F Y UW2 S", "refuse verb R IH0 F Y UW1 Z");
    }

    /** 每一列都能轉換；念法取自 CMUdict 中同一個字（不計撇號與句點）的某一種。 */
    @Test
    void everyCorrectionIsAPronunciationFromTheSource() {
        assertThat(corrections).isNotEmpty().allSatisfy(row -> {
            assertThat(row).hasSize(2);
            assertThat(ArpabetToKk.convert(row[1])).isNotBlank();
            assertThat(cmudict.entrySet().stream()
                    .filter(word -> letters(word.getKey()).equals(letters(row[0])))
                    .flatMap(word -> word.getValue().stream())).as(row[0]).contains(row[1]);
        });
    }

    @Test
    void noWordIsInBothLists() {
        assertThat(corrections.stream().map(row -> row[0]).toList())
                .doesNotContainAnyElementsOf(rows.stream().map(row -> row[0]).distinct().toList());
    }

    /** 比對念法時忽略次重音與無重音 AH、IH 的差別；單音節的字有沒有重音視為相同。 */
    private static String matchKey(String pronunciation) {
        String key = pronunciation.replace('2', '0');
        if (pronunciation.chars().filter(Character::isDigit).count() == 1) {
            key = key.replace('0', '1');
        }
        return key.replaceAll("\\bIH0\\b", "AH0");
    }

    private static String letters(String word) {
        return word.replace("'", "").replace(".", "");
    }

    private static List<String[]> rows(List<String> lines) {
        return lines.stream().filter(line -> !line.isBlank() && !line.startsWith("#"))
                .map(line -> Arrays.stream(line.split("\t")).map(String::strip).toArray(String[]::new))
                .toList();
    }

    private static String read(String file) {
        try {
            return Files.readString(Path.of(file), StandardCharsets.UTF_8).replace("\r\n", "\n");
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
