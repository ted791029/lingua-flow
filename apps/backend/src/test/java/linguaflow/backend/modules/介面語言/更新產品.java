package linguaflow.backend.modules.介面語言;

import io.cucumber.java.en.Given;
import linguaflow.backend.drivers.modules.介面語言.ProductUpdateDriver;
import linguaflow.backend.drivers.modules.介面語言.TranslationImportDriver;

public class 更新產品 {

    private final ProductUpdateDriver product;
    private final TranslationImportDriver imports;

    public 更新產品(ProductUpdateDriver product, TranslationImportDriver imports) {
        this.product = product;
        this.imports = imports;
    }

    @Given("更新產品")
    public void 更新產品() {
        imports.confirmAsPrecondition();
        product.update();
    }
}
