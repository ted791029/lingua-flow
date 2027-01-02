package linguaflow.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import linguaflow.lookup.application.Transcriptions;
import linguaflow.lookup.domain.TranscriptionSource;

/** 組裝標音：把每種語言的來源交給 Transcriptions。 */
@Configuration
class TranscriptionConfig {

    @Bean
    Transcriptions transcriptions(List<TranscriptionSource> sources) {
        return new Transcriptions(sources);
    }
}
