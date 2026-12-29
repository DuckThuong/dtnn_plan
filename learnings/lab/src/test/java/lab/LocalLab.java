package lab;

import com.github.fppt.jedismock.RedisServer;
import org.springframework.boot.SpringApplication;
import org.springframework.kafka.test.EmbeddedKafkaKraftBroker;

/**
 * Chạy lab KHÔNG cần Docker: Kafka nhúng + Redis giả lập, rồi bật ứng dụng ở cổng 8080.
 * Lệnh: gradlew bootTestRun. Dữ liệu mất khi tắt.
 */
public class LocalLab {
    public static void main(String[] args) throws Exception {
        // Tắt log khởi động dài của Kafka nhúng; Spring Boot sẽ đặt lại mức log của ứng dụng sau đó
        ((ch.qos.logback.classic.Logger) org.slf4j.LoggerFactory.getLogger("ROOT")).setLevel(ch.qos.logback.classic.Level.ERROR);

        RedisServer redis = RedisServer.newRedisServer().start();
        EmbeddedKafkaKraftBroker kafka = new EmbeddedKafkaKraftBroker(1, 3);
        kafka.afterPropertiesSet();
        Runtime.getRuntime().addShutdownHook(new Thread(kafka::destroy));

        System.setProperty("spring.data.redis.host", redis.getHost());
        System.setProperty("spring.data.redis.port", String.valueOf(redis.getBindPort()));
        System.setProperty("spring.kafka.bootstrap-servers", kafka.getBrokersAsString());
        SpringApplication.run(LabApplication.class, args);
    }
}
