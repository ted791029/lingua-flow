package linguaflow.backend.drivers.shared;

import org.springframework.boot.test.context.TestComponent;

import io.cucumber.spring.ScenarioScope;

/**
 * 記下最近一次查看的是哪一種期間（學習時間或跟讀句數），給「查看前一個期間」重查那一種；
 * 兩種的起訖日期與回應各自由它的 Driver 保存（specs/truth/features/backend/dsl.md 句型「查看前一個期間」）。
 */
@TestComponent
@ScenarioScope
public class PeriodViews {

    private Runnable latest;

    public void viewed(Runnable viewPrevious) {
        latest = viewPrevious;
    }

    public void viewPrevious() {
        if (latest == null) {
            throw new IllegalStateException("先前沒有查看過任何期間");
        }
        latest.run();
    }
}
