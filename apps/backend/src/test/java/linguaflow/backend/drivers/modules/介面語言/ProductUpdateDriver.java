package linguaflow.backend.drivers.modules.介面語言;

import org.springframework.boot.test.context.TestComponent;

import io.cucumber.spring.ScenarioScope;
import linguaflow.backend.drivers.shared.BackendProcess;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;

/** 更新產品：以不同的版本識別另外啟動一次後端，等它以新版附上的翻譯覆蓋內建語言後結束它。 */
@TestComponent
@ScenarioScope
public class ProductUpdateDriver {

    private static final int UPDATE_TIMEOUT_SECONDS = 60;
    private static final int POLL_MILLIS = 200;

    private final TestDatabaseDriver database;

    public ProductUpdateDriver(TestDatabaseDriver database) {
        this.database = database;
    }

    public void update() {
        String newRelease = database.freshImportedRelease() + "-updated";
        long deadline = System.nanoTime() + UPDATE_TIMEOUT_SECONDS * 1_000_000_000L;
        try (BackendProcess process = BackendProcess.start("--linguaflow.release=" + newRelease)) {
            while (!newRelease.equals(database.freshImportedRelease())) {
                if (!process.isRunning() || System.nanoTime() > deadline) {
                    throw new AssertionError("更新產品後 " + UPDATE_TIMEOUT_SECONDS
                            + " 秒內沒有記下新的版本識別，輸出尾端：" + process.outputTail());
                }
                Thread.sleep(POLL_MILLIS);
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }
}
