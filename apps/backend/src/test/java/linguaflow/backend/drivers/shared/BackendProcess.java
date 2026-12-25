package linguaflow.backend.drivers.shared;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

/**
 * 以測試的 classpath 另開的後端行程：與正式的容器指令相同的進入點，使用與測試相同的設定與資料庫。
 * 輸出寫進暫存檔，等待行程時不會因為讀取輸出而超過時限。
 */
public final class BackendProcess implements AutoCloseable {

    /** 已結束的行程：結束代碼與標準輸出、標準錯誤的內容。 */
    public record Finished(int exitCode, String output) {
    }

    private static final int STOP_TIMEOUT_SECONDS = 10;

    private final Process process;
    private final Path output;

    private BackendProcess(Process process, Path output) {
        this.process = process;
        this.output = output;
    }

    /** 啟動後端並帶上 {@code arguments}；輸出一律以 UTF-8 寫出，不依作業系統的預設編碼。 */
    public static BackendProcess start(String... arguments) {
        List<String> command = new ArrayList<>(List.of(
                Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-Dfile.encoding=UTF-8", "-Dsun.stdout.encoding=UTF-8", "-Dsun.stderr.encoding=UTF-8",
                "-cp", System.getProperty("java.class.path"),
                "linguaflow.LinguaFlowApplication", "--spring.profiles.active=test", "--server.port=0"));
        command.addAll(List.of(arguments));
        try {
            Path output = Files.createTempFile("linguaflow-backend-", ".log");
            Process process = new ProcessBuilder(command).redirectErrorStream(true)
                    .redirectOutput(output.toFile()).start();
            return new BackendProcess(process, output);
        } catch (IOException e) {
            throw new IllegalStateException("無法啟動後端行程", e);
        }
    }

    /** 等行程在時限內自行結束；逾時時失敗。 */
    public Finished waitForExit(int timeoutSeconds) {
        try {
            if (!process.waitFor(timeoutSeconds, TimeUnit.SECONDS)) {
                throw new AssertionError("後端行程沒有在 " + timeoutSeconds + " 秒內結束，輸出尾端：" + outputTail());
            }
            return new Finished(process.exitValue(), output());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }

    public boolean isRunning() {
        return process.isAlive();
    }

    public String outputTail() {
        String text = output();
        return text.substring(Math.max(0, text.length() - 1500));
    }

    private String output() {
        try {
            return new String(Files.readAllBytes(output), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new IllegalStateException("無法讀取後端行程的輸出", e);
        }
    }

    /** 結束這個行程並刪除它的輸出檔。 */
    @Override
    public void close() {
        process.destroyForcibly();
        try {
            process.waitFor(STOP_TIMEOUT_SECONDS, TimeUnit.SECONDS);
            Files.deleteIfExists(output);
        } catch (IOException e) {
            output.toFile().deleteOnExit();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
