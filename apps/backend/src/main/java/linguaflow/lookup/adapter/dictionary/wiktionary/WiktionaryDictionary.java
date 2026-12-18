package linguaflow.lookup.adapter.dictionary.wiktionary;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import linguaflow.lookup.adapter.dictionary.JdbcDictionary;

/** 日文辭典：匯入的中文維基詞典（R-05）。 */
@Component
class WiktionaryDictionary extends JdbcDictionary {

    WiktionaryDictionary(JdbcTemplate jdbc, @Value("${spring.flyway.placeholders.dict_schema}") String schema) {
        super(jdbc, schema, "ja");
    }
}
