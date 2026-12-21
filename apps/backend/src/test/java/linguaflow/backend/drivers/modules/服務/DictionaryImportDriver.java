package linguaflow.backend.drivers.modules.服務;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

import org.springframework.boot.test.context.TestComponent;

import io.cucumber.spring.ScenarioScope;

/** 以另一個行程執行辭典匯入指令（與正式的容器指令相同的入口與參數），使用與測試相同的設定與資料庫。 */
@TestComponent
@ScenarioScope
public class DictionaryImportDriver {

    private static final Path ORIGINAL = Path.of("src/test/resources/dictionary/ecdict.csv").toAbsolutePath();
    private static final Path UPDATED = Path.of("src/test/resources/dictionary/ecdict-updated.csv").toAbsolutePath();

    /** 以辭典檔匯入英文辭典，等指令結束並確認結束碼為 0。 */
    public void importEnglish(boolean updated) {
        run("en", updated ? UPDATED : ORIGINAL);
    }

    private void run(String language, Path source) {
        List<String> command = new ArrayList<>();
        command.add(Path.of(System.getProperty("java.home"), "bin", "java").toString());
        command.add("-cp");
        command.add(System.getProperty("java.class.path"));
        command.add("linguaflow.LinguaFlowApplication");
        command.add("--spring.profiles.active=test");
        command.add("--server.port=0");
        command.add("--import-dictionary=" + language);
        command.add("--source=" + source);
        try {
            Process process = new ProcessBuilder(command).redirectErrorStream(true).start();
            String output = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            boolean finished = process.waitFor(60, TimeUnit.SECONDS);
            if (!finished) {
                process.destroyForcibly();
            }
            assertThat(finished).as("辭典匯入指令應在 60 秒內結束").isTrue();
            assertThat(process.exitValue()).as("辭典匯入指令的結束碼（輸出尾端：%s）",
                    output.substring(Math.max(0, output.length() - 1500))).isZero();
        } catch (IOException e) {
            throw new IllegalStateException("無法執行辭典匯入指令", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }
}
