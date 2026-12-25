package linguaflow.interfacetext.adapter.translationimport;

import java.io.IOException;
import java.io.InputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.InvalidPathException;
import java.nio.file.Path;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.ExitCodeGenerator;
import org.springframework.boot.SpringApplication;
import org.springframework.context.ApplicationContext;
import org.springframework.stereotype.Component;

import linguaflow.interfacetext.application.ImportTranslation;
import linguaflow.interfacetext.application.UpdateBuiltInTranslations;
import linguaflow.interfacetext.domain.TranslationFile;
import linguaflow.interfacetext.domain.TranslationImportResult;
import linguaflow.shared.domain.Language;

/**
 * 匯入介面翻譯的一次性命令（R-04）：以 {@code --import-translation=<語言標籤>} 與 {@code --source=<檔案>} 啟動，
 * 在標準輸出說明結果後結束程式；匯入成功的結束代碼是 0，沒有匯入是 1。
 */
@Component
class ImportTranslationCommand implements ApplicationRunner {

    static final String LANGUAGE_OPTION = "import-translation";
    private static final String SOURCE_OPTION = "source";

    private static final Logger log = LoggerFactory.getLogger(ImportTranslationCommand.class);

    private final UpdateBuiltInTranslations updateBuiltInTranslations;
    private final ImportTranslation importTranslation;
    private final TranslationJsonReader reader;
    private final ApplicationContext context;

    ImportTranslationCommand(UpdateBuiltInTranslations updateBuiltInTranslations, ImportTranslation importTranslation,
            TranslationJsonReader reader, ApplicationContext context) {
        this.updateBuiltInTranslations = updateBuiltInTranslations;
        this.importTranslation = importTranslation;
        this.reader = reader;
        this.context = context;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!args.containsOption(LANGUAGE_OPTION)) {
            return;
        }
        // 不依作業系統的預設編碼，否則中文說明會變成問號
        PrintStream out = new PrintStream(System.out, true, StandardCharsets.UTF_8);
        int exitCode = importFile(args, out) ? 0 : 1;
        System.exit(SpringApplication.exit(context, (ExitCodeGenerator) () -> exitCode));
    }

    private boolean importFile(ApplicationArguments args, PrintStream out) {
        try {
            Language language = Language.of(single(args, LANGUAGE_OPTION));
            TranslationFile file = read(language, single(args, SOURCE_OPTION));
            // 先更新內建翻譯，否則更新產品後先匯入的內容會在服務啟動時被蓋掉；更新失敗就不匯入
            updateBuiltInTranslations.execute();
            TranslationImportResult result = importTranslation.execute(file);
            report(language, result, out);
            return result.isImported();
        } catch (IllegalArgumentException | IOException e) {
            out.println("沒有匯入介面翻譯：" + e.getMessage());
            return false;
        } catch (RuntimeException e) {
            log.error("匯入介面翻譯失敗", e);
            out.println("沒有匯入介面翻譯，原本的翻譯不變：發生錯誤，詳細內容在上方的紀錄。");
            return false;
        }
    }

    private TranslationFile read(Language language, String source) throws IOException {
        Path path;
        try {
            path = Path.of(source);
        } catch (InvalidPathException e) {
            throw new IOException("找不到翻譯檔 " + source, e);
        }
        if (!Files.isRegularFile(path)) {
            throw new IOException("找不到翻譯檔 " + source);
        }
        try (InputStream input = Files.newInputStream(path)) {
            return reader.read(language, input);
        } catch (IOException e) {
            throw new IOException("無法讀取翻譯檔 " + source, e);
        }
    }

    private static void report(Language language, TranslationImportResult result, PrintStream out) {
        if (!result.isImported()) {
            out.println("沒有匯入 " + language.tag() + " 的介面翻譯，原本的翻譯不變。請修正後再匯入：");
            print(result.getProblems(), out);
            return;
        }
        out.println("已匯入 " + language.tag() + " 的介面翻譯，重新整理網站或影片頁面後就會看到。");
        if (!result.getMissingCodes().isEmpty()) {
            out.println("缺少 " + result.getMissingCodes().size() + " 段文字，會以英文顯示，英文也沒有時以繁體中文顯示：");
            print(result.getMissingCodes(), out);
        }
        if (!result.getUnusedCodes().isEmpty()) {
            out.println("略過 " + result.getUnusedCodes().size() + " 段產品沒有使用的文字：");
            print(result.getUnusedCodes(), out);
        }
    }

    private static void print(List<String> lines, PrintStream out) {
        lines.forEach(line -> out.println("  " + line));
    }

    private static String single(ApplicationArguments args, String option) {
        List<String> values = args.getOptionValues(option);
        if (values == null || values.size() != 1 || values.get(0).isBlank()) {
            throw new IllegalArgumentException("缺少參數 --" + option + "=<值>");
        }
        return values.get(0).strip();
    }
}
