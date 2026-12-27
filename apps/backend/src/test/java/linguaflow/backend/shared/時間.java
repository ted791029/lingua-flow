package linguaflow.backend.shared;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneOffset;

import io.cucumber.java.en.Given;
import linguaflow.backend.drivers.shared.TestClock;

/** 測試時鐘的句型。 */
public class 時間 {

    private final TestClock clock;

    public 時間(TestClock clock) {
        this.clock = clock;
    }

    @Given("今天是 {string}，電腦的時間是 {string}")
    public void 今天是電腦的時間是(String 日期, String 時刻) {
        clock.set(LocalDate.parse(日期).atTime(LocalTime.parse(時刻)));
    }

    @Given("電腦的時區是 {string}")
    public void 電腦的時區是(String 時區) {
        clock.setOffset(switch (時區) {
            case "紐西蘭" -> ZoneOffset.ofHours(13);
            case "夏威夷" -> ZoneOffset.ofHours(-10);
            default -> throw new IllegalArgumentException("未知的時區：" + 時區);
        });
    }

    @Given("過了 {int} 天")
    public void 過了天(int 天數) {
        clock.advance(Duration.ofDays(天數));
    }

    @Given("{int} 分鐘後")
    public void 分鐘後(int 分鐘) {
        clock.advance(Duration.ofMinutes(分鐘));
    }

    @Given("之後送出的時刻 {string}")
    public void 之後送出的時刻(String 問題) {
        clock.breakRequestTimes(問題);
    }
}
