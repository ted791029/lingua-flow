package linguaflow.backend.modules.服務;

import io.cucumber.java.en.When;
import linguaflow.backend.drivers.modules.服務.AccessDriver;

/** 其他裝置的存取限制。 */
public class 存取限制 {

    private final AccessDriver access;

    public 存取限制(AccessDriver access) {
        this.access = access;
    }

    @When("從其他裝置連線讀取 {string}")
    public void 從其他裝置連線讀取(String 資料) {
        access.readFromOtherDevice(資料);
    }
}
