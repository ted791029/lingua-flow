package linguaflow.backend.drivers.shared;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import javax.sql.DataSource;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.boot.test.context.TestComponent;

import io.cucumber.spring.ScenarioScope;
import linguaflow.shared.domain.MatchKey;

/** 以 JDBC 直接讀寫測試資料庫：建立起點、寫入測試辭典，以及用新的連線讀取權威狀態。 */
@TestComponent
@ScenarioScope
public class TestDatabaseDriver {

    private record Sense(String language, String headword, String reading, String definition) {
    }

    private record Inflection(String language, String inflected, String lemma) {
    }

    // 測試辭典的來源：specs/truth/features/backend/dsl.md 句型「系統處於 {前置狀態}」的「擬定」說明與各 feature 的
    // `# 預設值：` 註解。每個詞只有一項解釋，解釋不含逗號與分號，讓將存的翻譯等於整項解釋；英文詞條都是小寫。
    private static final List<Sense> SENSES = List.of(
            new Sense("en", "apple", null, "蘋果"),
            new Sense("en", "home", null, "家"),
            new Sense("en", "call it a day", null, "今天到此為止"),
            new Sense("en", "short", null, "短的"),
            new Sense("en", "leave", null, "離開"),
            new Sense("en", "left", null, "左邊的"),
            new Sense("en", "go", null, "去"),
            new Sense("ja", "行く", "いく", "去"),
            new Sense("ja", "映画", "えいが", "電影"),
            new Sense("ja", "明後日", "あさって", "後天"),
            new Sense("ja", "生きる", "いきる", "活"));

    private static final List<Inflection> INFLECTIONS = List.of(
            new Inflection("en", "went", "go"),
            new Inflection("en", "left", "leave"),
            new Inflection("ja", "行きました", "行く"),
            new Inflection("ja", "生きた", "生きる"));

    private final JdbcTemplate jdbc;
    private final DataSource dataSource;
    private final String userSchema;
    private final String dictSchema;
    private final String release;

    public TestDatabaseDriver(
            JdbcTemplate jdbc,
            DataSource dataSource,
            @Value("${spring.flyway.placeholders.user_schema}") String userSchema,
            @Value("${spring.flyway.placeholders.dict_schema}") String dictSchema,
            @Value("${linguaflow.release}") String release) {
        this.jdbc = jdbc;
        this.dataSource = dataSource;
        this.userSchema = userSchema;
        this.dictSchema = dictSchema;
        this.release = release;
    }

    /** 清空單字庫、學習時間、跟讀紀錄與語音選擇，並把設定唯一一列的母語與當前學習語言都改為空。 */
    public void resetUserData() {
        jdbc.update("DELETE FROM " + userSchema + ".example_sentences");
        jdbc.update("DELETE FROM " + userSchema + ".vocabulary_entries");
        jdbc.update("DELETE FROM " + userSchema + ".study_time_records");
        jdbc.update("DELETE FROM " + userSchema + ".shadowing_records");
        jdbc.update("DELETE FROM " + userSchema + ".voice_choices");
        jdbc.update("UPDATE " + userSchema + ".settings SET native_language = NULL, learning_language = NULL WHERE id = 1");
    }

    /**
     * 還原所有 Example 共用的介面翻譯（20261225-153802/R-07）：在同一筆交易刪除內建以外的語言、把內建語言換成內建翻譯檔的內容，
     * 並把上次匯入內建翻譯的版本識別設為測試中的應用程式使用的識別。
     */
    public void restoreInterfaceTexts() {
        try (Connection connection = dataSource.getConnection()) {
            connection.setAutoCommit(false);
            try {
                restoreInterfaceTexts(connection);
                connection.commit();
            } catch (SQLException e) {
                connection.rollback();
                throw e;
            } finally {
                connection.setAutoCommit(true);
            }
        } catch (SQLException e) {
            throw new IllegalStateException("還原介面翻譯失敗", e);
        }
    }

    private void restoreInterfaceTexts(Connection connection) throws SQLException {
        List<String> builtIns = InterfaceTranslationFiles.BUILT_IN_LANGUAGES;
        String marks = String.join(", ", java.util.Collections.nCopies(builtIns.size(), "?"));
        try (PreparedStatement others = connection.prepareStatement(
                "DELETE FROM " + userSchema + ".interface_texts WHERE language NOT IN (" + marks + ")");
                PreparedStatement clear = connection.prepareStatement(
                        "DELETE FROM " + userSchema + ".interface_texts WHERE language = ?");
                PreparedStatement insert = connection.prepareStatement(
                        "INSERT INTO " + userSchema + ".interface_texts (language, code, content) VALUES (?, ?, ?)");
                PreparedStatement mark = connection.prepareStatement(
                        "UPDATE " + userSchema + ".builtin_translation_release SET imported_release = ? WHERE id = 1")) {
            for (int i = 0; i < builtIns.size(); i++) {
                others.setString(i + 1, builtIns.get(i));
            }
            others.executeUpdate();
            for (String language : builtIns) {
                Map<String, String> texts = InterfaceTranslationFiles.builtIn(language);
                if (interfaceTexts(connection, language).equals(texts)) {
                    continue;
                }
                clear.setString(1, language);
                clear.executeUpdate();
                for (Map.Entry<String, String> text : texts.entrySet()) {
                    insert.setString(1, language);
                    insert.setString(2, text.getKey());
                    insert.setString(3, text.getValue());
                    insert.addBatch();
                }
                insert.executeBatch();
            }
            mark.setString(1, release);
            mark.executeUpdate();
        }
    }

    /** 以新的資料庫連線讀 {@code interface_texts} 中某種語言的所有列，代號對文字；沒有列時為空。 */
    public Map<String, String> freshInterfaceTexts(String languageTag) {
        try (Connection connection = dataSource.getConnection()) {
            return interfaceTexts(connection, languageTag);
        } catch (SQLException e) {
            throw new IllegalStateException("讀取 interface_texts 失敗", e);
        }
    }

    /** 以新的資料庫連線讀上次匯入內建翻譯的版本識別。 */
    public String freshImportedRelease() {
        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement("SELECT imported_release FROM " + userSchema
                        + ".builtin_translation_release WHERE id = 1");
                ResultSet rows = statement.executeQuery()) {
            rows.next();
            return rows.getString(1);
        } catch (SQLException e) {
            throw new IllegalStateException("讀取 builtin_translation_release 失敗", e);
        }
    }

    private Map<String, String> interfaceTexts(Connection connection, String languageTag) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement(
                "SELECT code, content FROM " + userSchema + ".interface_texts WHERE language = ?")) {
            statement.setString(1, languageTag);
            Map<String, String> texts = new LinkedHashMap<>();
            try (ResultSet rows = statement.executeQuery()) {
                while (rows.next()) {
                    texts.put(rows.getString(1), rows.getString(2));
                }
            }
            return texts;
        }
    }

    /** 在資料庫直接放一筆英文單字（探針）：用來確認尚未選擇學習語言時，列表為空是因為沒有學習語言，而不是單字庫本來就空。 */
    public void insertEnglishProbe() {
        jdbc.update("INSERT INTO " + userSchema + ".vocabulary_entries"
                + " (language, text, type, status, match_key, sort_key) VALUES ('en', 'probe', 'word', 'memorizing', 'probe', 'probe')");
    }

    public void deleteEnglishProbe() {
        jdbc.update("DELETE FROM " + userSchema + ".vocabulary_entries WHERE language = 'en' AND text = 'probe'");
    }

    /** 以測試辭典取代辭典資料表的內容。 */
    public void seedDictionary() {
        jdbc.update("DELETE FROM " + dictSchema + ".dictionary_inflections");
        jdbc.update("DELETE FROM " + dictSchema + ".dictionary_entries");
        for (Sense sense : SENSES) {
            jdbc.update(
                    "INSERT INTO " + dictSchema + ".dictionary_entries"
                            + " (language, match_key, headword, reading, definition) VALUES (?, ?, ?, ?, ?)",
                    sense.language(), MatchKey.of(sense.headword()).value(), sense.headword(), sense.reading(),
                    sense.definition());
        }
        for (Inflection inflection : INFLECTIONS) {
            jdbc.update(
                    "INSERT INTO " + dictSchema + ".dictionary_inflections (language, match_key, lemma) VALUES (?, ?, ?)",
                    inflection.language(), MatchKey.of(inflection.inflected()).value(), inflection.lemma());
        }
    }

    /** 刪除辭典資料表的所有內容，模擬辭典尚未匯入。 */
    public void clearDictionary() {
        jdbc.update("DELETE FROM " + dictSchema + ".dictionary_inflections");
        jdbc.update("DELETE FROM " + dictSchema + ".dictionary_entries");
    }

    /** 在測試辭典另外新增一個詞條（不刪除原有的詞條），並確認恰好新增一筆。 */
    public void addDictionaryEntry(String language, String headword, String definition) {
        int added = jdbc.update(
                "INSERT INTO " + dictSchema + ".dictionary_entries"
                        + " (language, match_key, headword, reading, definition) VALUES (?, ?, ?, NULL, ?)",
                language, MatchKey.of(headword).value(), headword, definition);
        if (added != 1) {
            throw new IllegalStateException("新增辭典詞條 " + headword + " 應恰好一筆，實際 " + added);
        }
    }

    /** 資料庫中的一份複習進度。 */
    public record StoredProgress(int streak, java.time.LocalDate dueDate, int answerCount, java.util.UUID lastAnswerId) {
    }

    /** 複習斷言用的一筆單字庫項目。 */
    public record CardEntry(String language, String text, String translation, String status, String sortKey) {
    }

    /** 「記憶中」的一筆項目與它的下次複習日子；沒有進度時 {@code dueDate} 為 null。 */
    public record MemorizingCard(long entryId, java.time.LocalDate dueDate) {
    }

    /** 以新的資料庫連線讀某個項目的複習進度。 */
    public java.util.Optional<StoredProgress> freshProgress(long entryId) {
        return freshRows("SELECT streak, due_date, answer_count, last_answer_id FROM " + userSchema
                + ".review_progress WHERE entry_id = ?", rows -> new StoredProgress(rows.getInt(1),
                        rows.getDate(2).toLocalDate(), rows.getInt(3), uuid(rows.getBytes(4))), entryId)
                .stream().findFirst();
    }

    /** 以新的資料庫連線讀最近一次選擇是某個識別碼的進度列數。 */
    public long freshAnswerIdCount(java.util.UUID id) {
        byte[] bytes = java.nio.ByteBuffer.allocate(16)
                .putLong(id.getMostSignificantBits()).putLong(id.getLeastSignificantBits()).array();
        return freshRows("SELECT COUNT(*) FROM " + userSchema + ".review_progress WHERE last_answer_id = ?",
                rows -> rows.getLong(1), (Object) bytes).get(0);
    }

    /** 以新的資料庫連線讀某語言中文字相同（不分大小寫）的項目列數。 */
    public long freshTextCount(String language, String text) {
        return freshRows("SELECT COUNT(*) FROM " + userSchema + ".vocabulary_entries WHERE language = ? AND match_key = ?",
                rows -> rows.getLong(1), language, MatchKey.of(text).value()).get(0);
    }

    /** 以新的資料庫連線讀某語言某一天加入、目前是「記憶中」的項目數。 */
    public long freshAddedOnCount(String language, java.time.LocalDate date) {
        return freshRows("SELECT COUNT(*) FROM " + userSchema
                + ".vocabulary_entries WHERE language = ? AND status = 'memorizing' AND added_on = ?",
                rows -> rows.getLong(1), language, java.sql.Date.valueOf(date)).get(0);
    }

    public CardEntry freshCardEntry(long id) {
        return freshRows("SELECT language, text, translation, status, sort_key FROM " + userSchema
                + ".vocabulary_entries WHERE id = ?", rows -> new CardEntry(rows.getString(1), rows.getString(2),
                        rows.getString(3), rows.getString(4), rows.getString(5)), id).get(0);
    }

    public String freshEntryStatus(long id) {
        return freshCardEntry(id).status();
    }

    public List<String> freshExamples(long entryId) {
        return freshRows("SELECT original FROM " + userSchema + ".example_sentences WHERE entry_id = ? ORDER BY id",
                rows -> rows.getString(1), entryId);
    }

    public List<MemorizingCard> freshMemorizing(String language) {
        return freshRows("SELECT e.id, p.due_date FROM " + userSchema + ".vocabulary_entries e LEFT JOIN " + userSchema
                + ".review_progress p ON p.entry_id = e.id WHERE e.language = ? AND e.status = 'memorizing'",
                rows -> new MemorizingCard(rows.getLong(1),
                        rows.getDate(2) == null ? null : rows.getDate(2).toLocalDate()), language);
    }

    private static java.util.UUID uuid(byte[] bytes) {
        java.nio.ByteBuffer buffer = java.nio.ByteBuffer.wrap(bytes);
        return new java.util.UUID(buffer.getLong(), buffer.getLong());
    }

    @FunctionalInterface
    private interface RowReader<T> {
        T read(ResultSet rows) throws SQLException;
    }

    private <T> List<T> freshRows(String sql, RowReader<T> reader, Object... parameters) {
        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql)) {
            for (int i = 0; i < parameters.length; i++) {
                statement.setObject(i + 1, parameters[i]);
            }
            List<T> result = new java.util.ArrayList<>();
            try (ResultSet rows = statement.executeQuery()) {
                while (rows.next()) {
                    result.add(reader.read(rows));
                }
            }
            return result;
        } catch (SQLException e) {
            throw new IllegalStateException("查詢測試資料庫失敗：" + sql, e);
        }
    }

    /** 以新的資料庫連線讀 {@code settings} 唯一一列的母語；為空時回傳 null。 */
    public String freshNativeLanguage() {
        return freshSettingsColumn("native_language");
    }

    /** 以新的資料庫連線讀 {@code settings} 唯一一列的當前學習語言；為空時回傳 null。 */
    public String freshLearningLanguage() {
        return freshSettingsColumn("learning_language");
    }

    /** {@code voice_choices} 中的一列。 */
    public record StoredVoice(String id, String name) {
    }

    /** 以新的資料庫連線讀某語言的語音選擇。 */
    public List<StoredVoice> freshVoiceChoices(String language) {
        String sql = "SELECT voice_id, voice_name FROM " + userSchema + ".voice_choices WHERE language = ?";
        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setString(1, language);
            try (ResultSet rows = statement.executeQuery()) {
                var choices = new java.util.ArrayList<StoredVoice>();
                while (rows.next()) {
                    choices.add(new StoredVoice(rows.getString(1), rows.getString(2)));
                }
                return choices;
            }
        } catch (SQLException e) {
            throw new IllegalStateException("讀取語音選擇失敗", e);
        }
    }

    /** {@code transcriptions} 中的一列。 */
    public record StoredReading(int position, String reading, String label) {
    }

    /** 以新的資料庫連線讀某段文字的標音列，依 position 由小到大。 */
    public List<StoredReading> freshTranscriptions(String language, String matchKey) {
        return freshRows("SELECT position, reading, label FROM " + dictSchema
                + ".transcriptions WHERE language = ? AND match_key = ? ORDER BY position",
                rows -> new StoredReading(rows.getInt("position"), rows.getString("reading"), rows.getString("label")),
                language, matchKey);
    }

    public long freshTranscriptionCount(String language) {
        return freshRows("SELECT COUNT(*) FROM " + dictSchema + ".transcriptions WHERE language = ?",
                rows -> rows.getLong(1), language).get(0);
    }

    /** 以新的資料庫連線讀單字庫中某段文字的排列鍵。 */
    public List<String> freshSortKeys(String language, String text) {
        return freshRows(
                "SELECT sort_key FROM " + userSchema + ".vocabulary_entries WHERE language = ? AND text = ?",
                rows -> rows.getString("sort_key"), language, text);
    }

    /** 資料庫中的一筆單字庫項目與它的例句（依 id 由小到大）。 */
    public record StoredEntry(String text, String type, String translation, String status, String matchKey,
            String sortKey, List<String> examples) {
    }

    /**
     * 以新的資料庫連線讀 {@code vocabulary_entries} 中某語言的所有列，依 type（單字在前）、sort_key 由小到大
     * （空值排最後）、match_key 排列。
     */
    public List<StoredEntry> freshEntries(String language) {
        String entrySql = "SELECT id, text, type, translation, status, match_key, sort_key FROM " + userSchema
                + ".vocabulary_entries WHERE language = ? ORDER BY FIELD(type, 'word', 'phrase'), sort_key IS NULL,"
                + " sort_key, match_key";
        String exampleSql = "SELECT original FROM " + userSchema + ".example_sentences WHERE entry_id = ? ORDER BY id";
        try (Connection connection = dataSource.getConnection();
                PreparedStatement entries = connection.prepareStatement(entrySql);
                PreparedStatement examples = connection.prepareStatement(exampleSql)) {
            entries.setString(1, language);
            List<StoredEntry> result = new java.util.ArrayList<>();
            try (ResultSet rows = entries.executeQuery()) {
                while (rows.next()) {
                    examples.setLong(1, rows.getLong("id"));
                    List<String> originals = new java.util.ArrayList<>();
                    try (ResultSet exampleRows = examples.executeQuery()) {
                        while (exampleRows.next()) {
                            originals.add(exampleRows.getString(1));
                        }
                    }
                    result.add(new StoredEntry(rows.getString("text"), rows.getString("type"),
                            rows.getString("translation"), rows.getString("status"), rows.getString("match_key"),
                            rows.getString("sort_key"), originals));
                }
            }
            return result;
        } catch (SQLException e) {
            throw new IllegalStateException("讀取 vocabulary_entries 失敗", e);
        }
    }

    /** 以新的資料庫連線讀某語言某類型的 id，依 sort_key 由小到大（空值排最後）、match_key 排列。 */
    public List<Long> freshEntryIds(String language, String type) {
        String sql = "SELECT id FROM " + userSchema + ".vocabulary_entries WHERE language = ? AND type = ?"
                + " ORDER BY sort_key IS NULL, sort_key, match_key";
        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setString(1, language);
            statement.setString(2, type);
            List<Long> ids = new java.util.ArrayList<>();
            try (ResultSet rows = statement.executeQuery()) {
                while (rows.next()) {
                    ids.add(rows.getLong(1));
                }
            }
            return ids;
        } catch (SQLException e) {
            throw new IllegalStateException("讀取 vocabulary_entries 的 id 失敗", e);
        }
    }

    /** 以新的資料庫連線讀某語言某類型的列數。 */
    public long freshTypeCount(String language, String type) {
        String sql = "SELECT COUNT(*) FROM " + userSchema + ".vocabulary_entries WHERE language = ? AND type = ?";
        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setString(1, language);
            statement.setString(2, type);
            try (ResultSet rows = statement.executeQuery()) {
                rows.next();
                return rows.getLong(1);
            }
        } catch (SQLException e) {
            throw new IllegalStateException("讀取列數失敗", e);
        }
    }

    /** 以新的資料庫連線依 status 分組計算某語言的列數，回傳 {總數, 已熟練, 記憶中}。 */
    public long[] freshStatusCounts(String language) {
        String sql = "SELECT status, COUNT(*) FROM " + userSchema
                + ".vocabulary_entries WHERE language = ? GROUP BY status";
        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setString(1, language);
            long mastered = 0;
            long memorizing = 0;
            try (ResultSet rows = statement.executeQuery()) {
                while (rows.next()) {
                    if ("mastered".equals(rows.getString(1))) {
                        mastered = rows.getLong(2);
                    } else {
                        memorizing += rows.getLong(2);
                    }
                }
            }
            return new long[] {mastered + memorizing, mastered, memorizing};
        } catch (SQLException e) {
            throw new IllegalStateException("讀取詞彙量失敗", e);
        }
    }

    /** 以新的資料庫連線讀 {@code vocabulary_entries} 中是否有某個 id。 */
    public boolean freshEntryExists(long id) {
        return freshCount("SELECT COUNT(*) FROM " + userSchema + ".vocabulary_entries WHERE id = ?", id) > 0;
    }

    /** 以新的資料庫連線讀 {@code example_sentences} 中屬於某個項目的例句數。 */
    public long freshExampleCount(long entryId) {
        return freshCount("SELECT COUNT(*) FROM " + userSchema + ".example_sentences WHERE entry_id = ?", entryId);
    }

    private long freshCount(String sql, long parameter) {
        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, parameter);
            try (ResultSet rows = statement.executeQuery()) {
                rows.next();
                return rows.getLong(1);
            }
        } catch (SQLException e) {
            throw new IllegalStateException("讀取列數失敗", e);
        }
    }

    private String freshSettingsColumn(String column) {
        String sql = "SELECT " + column + " FROM " + userSchema + ".settings WHERE id = 1";
        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql);
                ResultSet rows = statement.executeQuery()) {
            if (!rows.next()) {
                throw new IllegalStateException("settings 沒有唯一的一列（id = 1）");
            }
            return rows.getString(1);
        } catch (SQLException e) {
            throw new IllegalStateException("讀取 settings." + column + " 失敗", e);
        }
    }

    /** 以新的資料庫連線加總某語言在起訖日期（含首尾）的 {@code duration_ms}。 */
    public long freshStudyTimeMs(String language, java.time.LocalDate from, java.time.LocalDate to) {
        return freshStudyTimeAggregate("COALESCE(SUM(duration_ms), 0)", language, from, to);
    }

    /** 以新的資料庫連線加總某語言的全部學習時間紀錄（不限日期，沒有列時為 0）。 */
    public long freshStudyTimeTotalMs(String language) {
        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement(
                        "SELECT COALESCE(SUM(duration_ms), 0) FROM " + userSchema + ".study_time_records WHERE language = ?")) {
            statement.setString(1, language);
            try (ResultSet rows = statement.executeQuery()) {
                rows.next();
                return rows.getLong(1);
            }
        } catch (SQLException e) {
            throw new IllegalStateException("讀取總學習時數失敗", e);
        }
    }

    /** 以新的資料庫連線讀某語言在起訖日期（含首尾）的學習時間紀錄列數。 */
    public long freshStudyTimeRows(String language, java.time.LocalDate from, java.time.LocalDate to) {
        return freshStudyTimeAggregate("COUNT(*)", language, from, to);
    }

    /** 以新的資料庫連線讀 {@code study_time_records} 中識別碼為某個 UUID 的列數。 */
    public long freshStudyRecordCount(java.util.UUID id) {
        byte[] bytes = java.nio.ByteBuffer.allocate(16)
                .putLong(id.getMostSignificantBits()).putLong(id.getLeastSignificantBits()).array();
        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement(
                        "SELECT COUNT(*) FROM " + userSchema + ".study_time_records WHERE id = ?")) {
            statement.setBytes(1, bytes);
            try (ResultSet rows = statement.executeQuery()) {
                rows.next();
                return rows.getLong(1);
            }
        } catch (SQLException e) {
            throw new IllegalStateException("讀取學習時間紀錄失敗", e);
        }
    }

    /** 以新的資料庫連線讀 {@code shadowing_records} 中識別碼為某個 UUID 的列數。 */
    public long freshShadowingRecordCount(java.util.UUID id) {
        byte[] bytes = java.nio.ByteBuffer.allocate(16)
                .putLong(id.getMostSignificantBits()).putLong(id.getLeastSignificantBits()).array();
        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement(
                        "SELECT COUNT(*) FROM " + userSchema + ".shadowing_records WHERE id = ?")) {
            statement.setBytes(1, bytes);
            try (ResultSet rows = statement.executeQuery()) {
                rows.next();
                return rows.getLong(1);
            }
        } catch (SQLException e) {
            throw new IllegalStateException("讀取跟讀紀錄失敗", e);
        }
    }

    /** 以新的資料庫連線讀某語言在起訖日期（含首尾）的跟讀紀錄列數。 */
    public long freshShadowingRows(String language, java.time.LocalDate from, java.time.LocalDate to) {
        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement("SELECT COUNT(*) FROM " + userSchema
                        + ".shadowing_records WHERE language = ? AND local_date BETWEEN ? AND ?")) {
            statement.setString(1, language);
            statement.setObject(2, from);
            statement.setObject(3, to);
            try (ResultSet rows = statement.executeQuery()) {
                rows.next();
                return rows.getLong(1);
            }
        } catch (SQLException e) {
            throw new IllegalStateException("讀取跟讀句數失敗", e);
        }
    }

    /** 以新的資料庫連線讀某語言的全部跟讀紀錄列數（不限日期）。 */
    public long freshShadowingTotal(String language) {
        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement(
                        "SELECT COUNT(*) FROM " + userSchema + ".shadowing_records WHERE language = ?")) {
            statement.setString(1, language);
            try (ResultSet rows = statement.executeQuery()) {
                rows.next();
                return rows.getLong(1);
            }
        } catch (SQLException e) {
            throw new IllegalStateException("讀取總跟讀句數失敗", e);
        }
    }

    private long freshStudyTimeAggregate(String expression, String language, java.time.LocalDate from, java.time.LocalDate to) {
        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement("SELECT " + expression + " FROM " + userSchema
                        + ".study_time_records WHERE language = ? AND local_date BETWEEN ? AND ?")) {
            statement.setString(1, language);
            statement.setObject(2, from);
            statement.setObject(3, to);
            try (ResultSet rows = statement.executeQuery()) {
                rows.next();
                return rows.getLong(1);
            }
        } catch (SQLException e) {
            throw new IllegalStateException("讀取學習時間失敗", e);
        }
    }
}
