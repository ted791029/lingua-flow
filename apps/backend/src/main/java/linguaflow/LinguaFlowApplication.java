package linguaflow;

import java.util.Arrays;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class LinguaFlowApplication {

    public static void main(String[] args) {
        SpringApplication application = new SpringApplication(LinguaFlowApplication.class);
        // 匯入辭典（20261125-220826/R-05）與介面翻譯（20261225-153802/R-04）是一次性命令，不啟動網頁服務，執行中的服務不會因連接埠衝突而無法匯入
        if (Arrays.stream(args).anyMatch(LinguaFlowApplication::isImport)) {
            application.setWebApplicationType(WebApplicationType.NONE);
        }
        application.run(args);
    }

    private static boolean isImport(String arg) {
        return arg.startsWith("--import-dictionary") || arg.startsWith("--import-translation");
    }
}
