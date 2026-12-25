package linguaflow.backend.drivers.modules.介面語言;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import org.springframework.boot.test.context.TestComponent;

import io.cucumber.spring.ScenarioScope;
import linguaflow.backend.drivers.shared.BackendProcess;
import linguaflow.backend.drivers.shared.InterfaceTranslationFiles;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;

/** 以另一個行程執行匯入介面翻譯的一次性命令，保存它的結果與執行前的翻譯。 */
@TestComponent
@ScenarioScope
public class TranslationImportDriver {

    private static final int IMPORT_TIMEOUT_SECONDS = 60;
    private static final Path FILES = Path.of("../../tests/test-data/interface-translations").toAbsolutePath().normalize();
    /** 代號以小數點分段；以完整的代號比對，不比對部分文字。 */
    private static final Pattern CODE = Pattern.compile("(?:website|extension|common)(?:\\.[A-Za-z0-9]+)+");
    private static final Pattern POSITION = Pattern.compile("第 (\\d+) 行第 (\\d+) 欄");

    /**
     * 一次匯入。
     *
     * @param expectedExitCode 寫在 Given 時應有的結束代碼
     * @param before           執行前這種語言的翻譯
     */
    public record Import(String language, Path file, int expectedExitCode, Map<String, String> before,
            BackendProcess.Finished result) {
    }

    private final TestDatabaseDriver database;
    private Import last;

    public TranslationImportDriver(TestDatabaseDriver database) {
        this.database = database;
    }

    /** 匯入測試資料中的翻譯檔，等命令結束並保存結果。 */
    public void run(String language, String fileName, int expectedExitCode) {
        confirmAsPrecondition();
        Path file = FILES.resolve(fileName + ".json");
        Map<String, String> before = database.freshInterfaceTexts(language);
        try (BackendProcess process = BackendProcess.start("--import-translation=" + language, "--source=" + file)) {
            last = new Import(language, file, expectedExitCode, before, process.waitForExit(IMPORT_TIMEOUT_SECONDS));
        }
    }

    /** 之後還有別的動作時，這次匯入是前置：結果和預期不同就直接失敗，不讓後面的斷言以錯誤的起點通過。 */
    public void confirmAsPrecondition() {
        if (last != null) {
            assertThat(last.result().exitCode()).as("前置的匯入 %s 的結束代碼，輸出：%s", last.file().getFileName(),
                    last.result().output()).isEqualTo(last.expectedExitCode());
        }
    }

    public Import last() {
        if (last == null) {
            throw new IllegalStateException("本情境尚未匯入介面翻譯");
        }
        return last;
    }

    /** 輸出中出現的繁體中文內建翻譯檔的代號。 */
    public Set<String> productCodesInOutput() {
        Set<String> allCodes = InterfaceTranslationFiles.builtIn("zh-Hant").keySet();
        return codesInOutput().stream().filter(allCodes::contains).collect(Collectors.toSet());
    }

    /** 輸出中出現的每個完整代號。 */
    public Set<String> codesInOutput() {
        return CODE.matcher(last().result().output()).results().map(java.util.regex.MatchResult::group)
                .collect(Collectors.toSet());
    }

    /** 輸出說明的位置：行與欄；沒有說明時為空。 */
    public List<Integer> positionInOutput() {
        Matcher matcher = POSITION.matcher(last().result().output());
        return matcher.find() ? List.of(Integer.valueOf(matcher.group(1)), Integer.valueOf(matcher.group(2)))
                : List.of();
    }

    public Map<String, String> fileTexts() {
        return InterfaceTranslationFiles.read(last().file());
    }

    /** 以新的資料庫連線讀這種語言目前的翻譯。 */
    public Map<String, String> storedTexts() {
        return database.freshInterfaceTexts(last().language());
    }
}
