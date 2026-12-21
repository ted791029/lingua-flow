package linguaflow.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import linguaflow.lookup.application.port.JapaneseTokenizer;
import linguaflow.vocabulary.domain.EntryCatalog;
import linguaflow.vocabulary.domain.VocabularyBook;

/** 組裝單字庫：整個服務共用一個，保存的位置與日文斷詞工具由這裡給定。 */
@Configuration
class VocabularyConfig {

    @Bean
    VocabularyBook vocabularyBook(EntryCatalog catalog, JapaneseTokenizer tokenizer) {
        return new VocabularyBook(catalog, tokenizer);
    }
}
