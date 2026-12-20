package linguaflow.lookup.adapter.dictionaryimport;

import java.nio.file.Path;
import java.util.List;
import java.util.Locale;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.ExitCodeGenerator;
import org.springframework.boot.SpringApplication;
import org.springframework.context.ApplicationContext;
import org.springframework.stereotype.Component;

import linguaflow.lookup.domain.Dictionary;

/**
 * 辭典匯入的一次性命令（R-05）：以 {@code --import-dictionary=<語言>} 與 {@code --source=<檔案>} 啟動，
 * 找出該語言的辭典並呼叫它的匯入，完成後結束程式；失敗時整批回滾，保留匯入前的辭典。
 */
@Component
public class DictionaryImportCommand implements ApplicationRunner {

    public static final String LANGUAGE_OPTION = "import-dictionary";
    public static final String SOURCE_OPTION = "source";

    private static final Logger log = LoggerFactory.getLogger(DictionaryImportCommand.class);

    private final List<Dictionary> dictionaries;
    private final ApplicationContext context;

    public DictionaryImportCommand(List<Dictionary> dictionaries, ApplicationContext context) {
        this.dictionaries = dictionaries;
        this.context = context;
    }

    @Override
    public void run(ApplicationArguments args) throws Exception {
        if (!args.containsOption(LANGUAGE_OPTION)) {
            return;
        }
        int exitCode = 0;
        try {
            importDictionary(single(args, LANGUAGE_OPTION), Path.of(single(args, SOURCE_OPTION)));
        } catch (RuntimeException | java.io.IOException e) {
            log.error("辭典匯入失敗，保留匯入前的辭典", e);
            exitCode = 1;
        }
        int code = exitCode;
        System.exit(SpringApplication.exit(context, (ExitCodeGenerator) () -> code));
    }

    void importDictionary(String language, Path source) throws java.io.IOException {
        String lang = language.strip().toLowerCase(Locale.ROOT);
        Dictionary dictionary = dictionaries.stream().filter(d -> d.language().equals(lang)).findFirst()
                .orElseThrow(() -> new IllegalArgumentException("不支援的辭典語言：" + language + "（可用 en、ja）"));
        dictionary.importDictionary(source);
    }

    private static String single(ApplicationArguments args, String option) {
        List<String> values = args.getOptionValues(option);
        if (values == null || values.size() != 1 || values.get(0).isBlank()) {
            throw new IllegalArgumentException("缺少參數 --" + option + "=<值>");
        }
        return values.get(0);
    }
}
