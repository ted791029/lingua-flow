package linguaflow.database.drivers.modules.發音;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

import javax.sql.DataSource;

import org.springframework.boot.test.context.TestComponent;

import io.cucumber.spring.ScenarioScope;
import linguaflow.database.drivers.shared.DatabaseDriver;

/** 語音選擇資料表的寫入與查證（20261230-233556/R-03）。 */
@TestComponent
@ScenarioScope
public class VoiceChoiceTableDriver {

    private final DatabaseDriver database;
    private final DataSource dataSource;

    public VoiceChoiceTableDriver(DatabaseDriver database, DataSource dataSource) {
        this.database = database;
        this.dataSource = dataSource;
    }

    /** 新增一筆語音選擇，識別與名稱都是語音的名稱。 */
    public void writeChoice(String language, String voice) throws SQLException {
        database.write(connection -> insert(connection, language, voice));
    }

    /** 再寫入一種語言的選擇：先確認已有一列且語音不同，預期被資料庫拒絕。 */
    public void attemptRejectedChoice(String language, String voice) throws SQLException {
        String existing = choice(language);
        if (existing == null || existing.startsWith(voice + "\n")) {
            throw new IllegalStateException(language + " 必須已有一筆和 " + voice + " 不同的語音選擇");
        }
        database.attemptRejectedWrite(
                () -> database.queryLong("SELECT COUNT(*) FROM " + database.userSchema() + ".voice_choices"),
                () -> choice(language),
                connection -> insert(connection, language, voice));
    }

    /** 以新的連線讀取該語言那一列的識別與名稱；沒有這一列時為 null。 */
    private String choice(String language) throws SQLException {
        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement("SELECT voice_id, voice_name FROM "
                        + database.userSchema() + ".voice_choices WHERE language = ?")) {
            statement.setString(1, language);
            try (ResultSet rows = statement.executeQuery()) {
                return rows.next() ? rows.getString(1) + "\n" + rows.getString(2) : null;
            }
        }
    }

    private void insert(Connection connection, String language, String voice) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement("INSERT INTO " + database.userSchema()
                + ".voice_choices (language, voice_id, voice_name) VALUES (?, ?, ?)")) {
            statement.setString(1, language);
            statement.setString(2, voice);
            statement.setString(3, voice);
            statement.executeUpdate();
        }
    }
}
