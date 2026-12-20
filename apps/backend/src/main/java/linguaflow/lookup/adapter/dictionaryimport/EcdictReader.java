package linguaflow.lookup.adapter.dictionaryimport;

import java.io.BufferedReader;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * 串流讀取 ECDICT 的 {@code ecdict.csv}（R-05）：只取單字、音標、中文解釋與詞形變化，略過沒有中文解釋的列。
 * 中文解釋每一行是一個詞性的解釋，一行匯入成一項；詞形變化取類型 {@code 0} 的原形（R-06）。
 */
public final class EcdictReader implements DictionaryReader {

    private static final Pattern PART_OF_SPEECH = Pattern.compile("^([a-z]+\\.(?:\\s*&\\s*[a-z]+\\.)*)\\s*");

    @Override
    public void read(Path source, DictionarySink sink) throws IOException {
        try (BufferedReader reader = Files.newBufferedReader(source, StandardCharsets.UTF_8)) {
            CsvRecords records = new CsvRecords(reader);
            List<String> header = records.next();
            if (header == null) {
                return;
            }
            Map<String, Integer> columns = indexOf(header);
            int word = column(columns, "word");
            int phonetic = column(columns, "phonetic");
            int translation = column(columns, "translation");
            int exchange = column(columns, "exchange");
            for (List<String> row = records.next(); row != null; row = records.next()) {
                String headword = field(row, word).strip();
                List<String> lines = definitionLines(field(row, translation));
                if (headword.isEmpty() || lines.isEmpty()) {
                    continue;
                }
                String soundmark = blankToNull(field(row, phonetic));
                for (String line : lines) {
                    Matcher matcher = PART_OF_SPEECH.matcher(line);
                    String partOfSpeech = null;
                    String definition = line;
                    if (matcher.find() && matcher.end() < line.length()) {
                        partOfSpeech = matcher.group(1);
                        definition = line.substring(matcher.end());
                    }
                    sink.entry(headword, soundmark, null, partOfSpeech, TraditionalChinese.of(definition.strip()));
                }
                String lemma = lemmaOf(field(row, exchange));
                if (lemma != null && !lemma.equals(headword)) {
                    sink.inflection(headword, lemma);
                }
            }
        }
    }

    private static List<String> definitionLines(String translation) {
        List<String> lines = new ArrayList<>();
        for (String line : translation.replace("\\n", "\n").split("\\R")) {
            String stripped = line.strip();
            if (!stripped.isEmpty()) {
                lines.add(stripped);
            }
        }
        return lines;
    }

    private static String lemmaOf(String exchange) {
        for (String part : exchange.split("/")) {
            if (part.startsWith("0:") && part.length() > 2) {
                return part.substring(2).strip();
            }
        }
        return null;
    }

    private static Map<String, Integer> indexOf(List<String> header) {
        Map<String, Integer> columns = new HashMap<>();
        for (int i = 0; i < header.size(); i++) {
            columns.put(header.get(i).strip().toLowerCase(java.util.Locale.ROOT), i);
        }
        return columns;
    }

    private static int column(Map<String, Integer> columns, String name) {
        Integer index = columns.get(name);
        if (index == null) {
            throw new IllegalArgumentException("ecdict.csv 缺少欄位 " + name);
        }
        return index;
    }

    private static String field(List<String> row, int index) {
        return index < row.size() ? row.get(index) : "";
    }

    private static String blankToNull(String value) {
        String stripped = value.strip();
        return stripped.isEmpty() ? null : stripped;
    }

    /** RFC 4180 的 CSV：欄位可用雙引號包住，引號內的逗號、換行與成對的雙引號都屬於欄位內容。 */
    static final class CsvRecords {

        private final BufferedReader reader;

        CsvRecords(BufferedReader reader) {
            this.reader = reader;
        }

        List<String> next() throws IOException {
            String line = reader.readLine();
            if (line == null) {
                return null;
            }
            List<String> fields = new ArrayList<>();
            StringBuilder field = new StringBuilder();
            boolean quoted = false;
            while (true) {
                for (int i = 0; i < line.length(); i++) {
                    char c = line.charAt(i);
                    if (quoted) {
                        if (c == '"') {
                            if (i + 1 < line.length() && line.charAt(i + 1) == '"') {
                                field.append('"');
                                i++;
                            } else {
                                quoted = false;
                            }
                        } else {
                            field.append(c);
                        }
                    } else if (c == '"') {
                        quoted = true;
                    } else if (c == ',') {
                        fields.add(field.toString());
                        field.setLength(0);
                    } else {
                        field.append(c);
                    }
                }
                if (!quoted) {
                    break;
                }
                line = reader.readLine();
                if (line == null) {
                    break;
                }
                field.append('\n');
            }
            fields.add(field.toString());
            return fields;
        }
    }
}
