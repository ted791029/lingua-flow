package linguaflow.lookup.adapter.dictionary.ecdict;

import java.io.IOException;
import java.nio.file.Path;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import linguaflow.lookup.adapter.dictionary.JdbcDictionary;
import linguaflow.lookup.adapter.dictionaryimport.DictionaryImporter;
import linguaflow.lookup.adapter.dictionaryimport.EcdictReader;
import linguaflow.lookup.domain.DictionaryExplanation;

/** 英文辭典：匯入的 ECDICT（R-05）。 */
@Component
class EcdictDictionary extends JdbcDictionary {

    EcdictDictionary(JdbcTemplate jdbc, @Value("${spring.flyway.placeholders.dict_schema}") String schema,
            DictionaryImporter importer) {
        super(jdbc, schema, "en", importer, new EcdictReader());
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
