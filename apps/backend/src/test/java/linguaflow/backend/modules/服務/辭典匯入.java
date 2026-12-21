package linguaflow.backend.modules.服務;

import io.cucumber.java.en.Given;
import linguaflow.backend.drivers.modules.服務.DictionaryImportDriver;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;

public class 辭典匯入 {

    private final DictionaryImportDriver importer;
    private final TestDatabaseDriver database;

    public 辭典匯入(DictionaryImportDriver importer, TestDatabaseDriver database) {
        this.importer = importer;
        this.database = database;
    }

    @Given("辭典尚未匯入")
    public void 辭典尚未匯入() {
        database.clearDictionary();
    }

    @Given("執行辭典匯入指令")
    public void 執行辭典匯入指令() {
        importer.importEnglish(false);
    }

    @Given("以更新過的辭典檔執行辭典匯入指令")
    public void 以更新過的辭典檔執行辭典匯入指令() {
        importer.importEnglish(true);
    }
}
