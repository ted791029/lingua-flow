package linguaflow.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import linguaflow.interfacetext.adapter.translationimport.ClasspathBuiltInTranslations;
import linguaflow.interfacetext.domain.InterfaceTranslationBook;
import linguaflow.interfacetext.domain.InterfaceTranslationRepository;

/** 組裝介面翻譯：整個服務共用一個，保存的位置與作為基準的繁體中文由這裡給定。 */
@Configuration
class InterfaceTextConfig {

    @Bean
    InterfaceTranslationBook interfaceTranslationBook(InterfaceTranslationRepository repository,
            ClasspathBuiltInTranslations builtIns) {
        return new InterfaceTranslationBook(repository, builtIns.traditionalChinese().translation());
    }
}
