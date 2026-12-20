package linguaflow.lookup.adapter.dictionary;

import java.io.IOException;
import java.nio.file.Path;
import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;

import linguaflow.lookup.adapter.dictionaryimport.DictionaryImporter;
import linguaflow.lookup.adapter.dictionaryimport.DictionaryReader;
import linguaflow.lookup.domain.Dictionary;
import linguaflow.lookup.domain.DictionaryEntry;
import linguaflow.shared.domain.MatchKey;

/** 讀本機資料庫 {@code linguaflow_dict} 的辭典；比對鍵規則與單字庫相同（R-04、R-05）。 */
public abstract class JdbcDictionary implements Dictionary {

    private final JdbcTemplate jdbc;
    private final String schema;
    private final String language;

    private final DictionaryImporter importer;
    private final DictionaryReader reader;

    protected JdbcDictionary(JdbcTemplate jdbc, String schema, String language, DictionaryImporter importer,
            DictionaryReader reader) {
        this.jdbc = jdbc;
        this.schema = schema;
        this.language = language;
        this.importer = importer;
        this.reader = reader;
    }

    @Override
    public void importDictionary(Path source) throws IOException {
        importer.importFrom(language, reader, source);
    }

    @Override
    public String language() {
        return language;
    }

    @Override
    public boolean isImported() {
        return Boolean.TRUE.equals(jdbc.queryForObject(
                "SELECT EXISTS (SELECT 1 FROM " + schema + ".dictionary_entries WHERE language = ?)",
                Boolean.class, language));
    }

    @Override
    public List<DictionaryEntry> find(String text) {
        return jdbc.query(
                "SELECT headword, phonetic, reading, part_of_speech, definition FROM " + schema
                        + ".dictionary_entries WHERE language = ? AND match_key = ? ORDER BY id",
                (rows, index) -> new DictionaryEntry(rows.getString("headword"), rows.getString("phonetic"),
                        rows.getString("reading"), rows.getString("part_of_speech"), rows.getString("definition")),
                language, MatchKey.of(text).value());
    }

    @Override
    public Optional<String> lemmaOf(String text) {
        return jdbc.query(
                "SELECT lemma FROM " + schema + ".dictionary_inflections WHERE language = ? AND match_key = ?",
                (rows, index) -> rows.getString("lemma"), language, MatchKey.of(text).value()).stream().findFirst();
    }
}
