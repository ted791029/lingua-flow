package linguaflow.lookup.adapter.dictionaryimport;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.zip.GZIPInputStream;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * 串流讀取 kaikki.org 的中文維基詞典擷取檔（R-05）：只取 {@code lang_code} 為 {@code ja} 的詞條的詞性、解釋與讀音，
 * 依擷取檔的順序交出；沒有解釋但有轉址的詞條改用轉址目標的解釋。副檔名為 {@code .gz} 時以 gzip 解壓。
 */
public final class WiktionaryReader implements DictionaryReader {

    private static final String JAPANESE = "ja";

    private final ObjectMapper json = new ObjectMapper();

    @Override
    public void read(Path source, DictionarySink sink) throws IOException {
        try (BufferedReader reader = open(source)) {
            for (String line = reader.readLine(); line != null; line = reader.readLine()) {
                if (line.isBlank()) {
                    continue;
                }
                accept(json.readTree(line), sink);
            }
        }
    }

    private static BufferedReader open(Path source) throws IOException {
        InputStream input = Files.newInputStream(source);
        if (source.getFileName().toString().endsWith(".gz")) {
            input = new GZIPInputStream(input, 1 << 16);
        }
        return new BufferedReader(new InputStreamReader(input, StandardCharsets.UTF_8), 1 << 16);
    }

    private static void accept(JsonNode node, DictionarySink sink) {
        if (node.hasNonNull("redirect") && node.hasNonNull("title")) {
            sink.redirect(node.get("title").asText(), node.get("redirect").asText());
            return;
        }
        if (!JAPANESE.equals(node.path("lang_code").asText()) || !node.hasNonNull("word")) {
            return;
        }
        String word = node.get("word").asText().strip();
        if (word.isEmpty()) {
            return;
        }
        String reading = readingOf(node, word);
        String partOfSpeech = blankToNull(node.path("pos").asText());
        boolean hasDefinition = false;
        for (JsonNode sense : node.path("senses")) {
            String definition = definitionOf(sense);
            if (definition != null) {
                sink.entry(word, null, reading, partOfSpeech, TraditionalChinese.of(definition));
                hasDefinition = true;
            }
        }
        if (!hasDefinition) {
            JsonNode redirects = node.path("redirects");
            if (redirects.isArray() && !redirects.isEmpty()) {
                sink.redirect(word, redirects.get(0).asText());
            }
        }
    }

    /** 一個意思的解釋；擷取檔的 glosses 由上層到下層排列，取最後一層。 */
    private static String definitionOf(JsonNode sense) {
        JsonNode glosses = sense.path("glosses");
        for (int i = glosses.size() - 1; i >= 0; i--) {
            String gloss = glosses.get(i).asText().strip();
            if (!gloss.isEmpty()) {
                return gloss;
            }
        }
        return null;
    }

    /** 讀音取 canonical 形式的 ruby；沒有 ruby 而詞只有假名時就是詞本身（片假名轉平假名）；都沒有時為空。 */
    private static String readingOf(JsonNode node, String word) {
        for (JsonNode form : node.path("forms")) {
            if (!hasTag(form, "canonical") || !form.path("ruby").isArray() || form.path("ruby").isEmpty()) {
                continue;
            }
            StringBuilder reading = new StringBuilder();
            for (JsonNode pair : form.path("ruby")) {
                if (pair.isArray() && pair.size() >= 2) {
                    reading.append(pair.get(1).asText());
                }
            }
            if (!reading.isEmpty()) {
                return toHiragana(reading.toString());
            }
        }
        return isKana(word) ? toHiragana(word) : null;
    }

    private static boolean hasTag(JsonNode form, String tag) {
        for (JsonNode value : form.path("tags")) {
            if (tag.equals(value.asText())) {
                return true;
            }
        }
        return false;
    }

    private static boolean isKana(String text) {
        return text.codePoints().allMatch(c -> isHiragana(c) || isKatakana(c) || c == 'ー');
    }

    private static boolean isHiragana(int c) {
        return c >= 0x3041 && c <= 0x309F;
    }

    private static boolean isKatakana(int c) {
        return c >= 0x30A1 && c <= 0x30FA;
    }

    private static String toHiragana(String text) {
        StringBuilder hiragana = new StringBuilder(text.length());
        text.codePoints().forEach(c -> hiragana.appendCodePoint(isKatakana(c) && c <= 0x30F6 ? c - 0x60 : c));
        return hiragana.toString();
    }

    private static String blankToNull(String value) {
        String stripped = value == null ? "" : value.strip();
        return stripped.isEmpty() ? null : stripped;
    }
}
