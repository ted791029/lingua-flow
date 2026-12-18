package linguaflow;

import java.util.Arrays;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class LinguaFlowApplication {

    public static void main(String[] args) {
        SpringApplication application = new SpringApplication(LinguaFlowApplication.class);
        // 辭典匯入是一次性命令（R-05），不啟動網頁服務，執行中的服務不會因連接埠衝突而無法匯入
        if (Arrays.stream(args).anyMatch(arg -> arg.startsWith("--import-dictionary"))) {
            application.setWebApplicationType(WebApplicationType.NONE);
        }
        application.run(args);
    }
}
