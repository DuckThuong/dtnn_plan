package lab;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.util.backoff.FixedBackOff;
import tools.jackson.core.JacksonException;

@Configuration
public class KafkaConfig {

    @Bean
    NewTopic cancelledTopic(@Value("${lab.topic}") String topic) {
        return TopicBuilder.name(topic).partitions(3).replicas(1).build();
    }

    /** Topic chứa bản tin hỏng. Số partition phải >= topic gốc vì bản tin giữ nguyên số partition. */
    @Bean
    NewTopic deadLetterTopic(@Value("${lab.topic}") String topic) {
        return TopicBuilder.name(topic + "-dlt").partitions(3).replicas(1).build();
    }

    @Bean
    DefaultErrorHandler errorHandler(KafkaTemplate<String, String> kafka) {
        // Lỗi thì thử lại 2 lần, cách nhau 500 ms, rồi chuyển sang "<topic>-dlt"
        DefaultErrorHandler handler = new DefaultErrorHandler(
                new DeadLetterPublishingRecoverer(kafka), new FixedBackOff(500L, 2L));
        // JSON hỏng thì thử lại cũng hỏng: chuyển thẳng sang DLT
        handler.addNotRetryableExceptions(JacksonException.class);
        return handler;
    }
}
