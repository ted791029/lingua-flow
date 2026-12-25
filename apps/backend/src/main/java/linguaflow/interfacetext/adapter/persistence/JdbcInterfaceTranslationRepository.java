package linguaflow.interfacetext.adapter.persistence;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import linguaflow.interfacetext.domain.InterfaceText;
import linguaflow.interfacetext.domain.InterfaceTranslation;
import linguaflow.interfacetext.domain.InterfaceTranslationRepository;
import linguaflow.interfacetext.domain.MessageInspector;
import linguaflow.shared.domain.Language;

@Repository
class JdbcInterfaceTranslationRepository implements InterfaceTranslationRepository {

    private final JdbcTemplate jdbc;
    private final MessageInspector inspector;
    private final String texts;
    private final String release;

    JdbcInterfaceTranslationRepository(JdbcTemplate jdbc, MessageInspector inspector,
            @Value("${spring.flyway.placeholders.user_schema}") String schema) {
        this.jdbc = jdbc;
        this.inspector = inspector;
        this.texts = schema + ".interface_texts";
        this.release = schema + ".builtin_translation_release";
    }

    @Override
    public InterfaceTranslation find(Language language) {
        return new InterfaceTranslation(language,
                jdbc.query("SELECT code, content FROM " + texts + " WHERE language = ? ORDER BY code",
                        (row, index) -> new InterfaceText(language, row.getString(1), row.getString(2), inspector),
                        language.tag()));
    }

    @Override
    public void replace(InterfaceTranslation translation) {
        String language = translation.getLanguage().tag();
        jdbc.update("DELETE FROM " + texts + " WHERE language = ?", language);
        List<Object[]> rows = translation.texts().stream()
                .map(text -> new Object[] {language, text.getCode(), text.getContent()})
                .toList();
        jdbc.batchUpdate("INSERT INTO " + texts + " (language, code, content) VALUES (?, ?, ?)", rows);
    }

    @Override
    public Optional<String> lockImportedRelease() {
        // 唯一一列當作鎖：交易結束前，另一個匯入或更新會在這裡等待
        return Optional.ofNullable(jdbc.queryForObject(
                "SELECT imported_release FROM " + release + " WHERE id = 1 FOR UPDATE", String.class));
    }

    @Override
    public void saveImportedRelease(String importedRelease) {
        jdbc.update("UPDATE " + release + " SET imported_release = ? WHERE id = 1", importedRelease);
    }
}
