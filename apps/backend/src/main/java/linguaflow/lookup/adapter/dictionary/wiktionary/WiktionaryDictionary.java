package linguaflow.lookup.adapter.dictionary.wiktionary;

import java.io.IOException;
import java.nio.file.Path;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import linguaflow.lookup.adapter.dictionary.JdbcDictionary;
import linguaflow.lookup.adapter.dictionaryimport.DictionaryImporter;
import linguaflow.lookup.adapter.dictionaryimport.WiktionaryReader;
import linguaflow.lookup.domain.DictionaryExplanation;

/** 日文辭典：匯入的中文維基詞典（R-05）。 */
@Component
class WiktionaryDictionary extends JdbcDictionary {

    WiktionaryDictionary(JdbcTemplate jdbc, @Value("${spring.flyway.placeholders.dict_schema}") String schema,
            DictionaryImporter importer) {
        super(jdbc, schema, "ja", importer, new WiktionaryReader());
    }

    @Override
    public DictionaryExplanation explain(String text) {
        return super.explain(text);
    }

    @Override
    public void importDictionary(Path source) throws IOException {
        super.importDictionary(source);
    }

    @Override
    public boolean isAvailable(String nativeLanguage) {
        return super.isAvailable(nativeLanguage);
    }

    @Override
    public boolean isImported() {
        return super.isImported();
    }
}
