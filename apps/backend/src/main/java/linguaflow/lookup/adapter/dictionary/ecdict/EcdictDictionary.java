package linguaflow.lookup.adapter.dictionary.ecdict;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import linguaflow.lookup.adapter.dictionary.JdbcDictionary;

/** 英文辭典：匯入的 ECDICT（R-05）。 */
@Component
class EcdictDictionary extends JdbcDictionary {

    EcdictDictionary(JdbcTemplate jdbc, @Value("${spring.flyway.placeholders.dict_schema}") String schema) {
        super(jdbc, schema, "en");
    }
}
