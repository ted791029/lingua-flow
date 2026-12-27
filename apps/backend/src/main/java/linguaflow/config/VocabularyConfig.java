package linguaflow.config;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import linguaflow.lookup.application.port.JapaneseTokenizer;
import linguaflow.vocabulary.domain.EntryCatalog;
import linguaflow.vocabulary.domain.VocabularyBook;
import linguaflow.vocabulary.domain.VocabularyEntryRepository;
import linguaflow.vocabulary.domain.review.ReviewDeck;
import linguaflow.vocabulary.domain.review.ReviewProgressRepository;

/** 組裝單字庫：整個服務共用一個，保存的位置與日文斷詞工具由這裡給定。 */
@Configuration
class VocabularyConfig {

    @Bean
    ReviewDeck reviewDeck(VocabularyBook book, VocabularyEntryRepository entries, ReviewProgressRepository progress) {
        return new ReviewDeck(book, entries, progress);
    }

    @Bean
    VocabularyBook vocabularyBook(EntryCatalog catalog, JapaneseTokenizer tokenizer,
            ObjectProvider<ReviewDeck> reviewDeck) {
        // 單字庫與複習互相需要：單字庫只認得 MemorizingProgress，用到時才取得實作它的 ReviewDeck
        return new VocabularyBook(catalog, tokenizer, entry -> reviewDeck.getObject().clear(entry));
    }
}
