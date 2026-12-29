package lab.experiments;

import org.apache.kafka.clients.admin.Admin;
import org.apache.kafka.clients.admin.NewTopic;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.apache.kafka.clients.consumer.KafkaConsumer;
import org.apache.kafka.clients.producer.KafkaProducer;
import org.apache.kafka.common.serialization.StringDeserializer;
import org.apache.kafka.common.serialization.StringSerializer;
import org.springframework.kafka.test.EmbeddedKafkaKraftBroker;

import java.time.Duration;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Đồ nghề chung: một broker Kafka nhúng và hàm tạo producer / consumer thuần (không qua Spring). */
final class KafkaLab {

    private static EmbeddedKafkaKraftBroker broker;

    private KafkaLab() {
    }

    static synchronized String servers() {
        if (broker == null) {
            broker = new EmbeddedKafkaKraftBroker(1, 1);
            // Cụm 1 node: topic nội bộ của transaction phải hạ số bản sao xuống 1
            broker.brokerProperty("transaction.state.log.replication.factor", "1");
            broker.brokerProperty("transaction.state.log.min.isr", "1");
            broker.afterPropertiesSet();
            Runtime.getRuntime().addShutdownHook(new Thread(broker::destroy));
        }
        return broker.getBrokersAsString();
    }

    static void createTopic(String name, int partitions) throws Exception {
        try (Admin admin = Admin.create(Map.of("bootstrap.servers", servers()))) {
            admin.createTopics(List.of(new NewTopic(name, partitions, (short) 1))).all().get();
        }
    }

    static KafkaProducer<String, String> producer(Map<String, Object> extra) {
        Map<String, Object> cfg = new HashMap<>(Map.of("bootstrap.servers", servers()));
        cfg.putAll(extra);
        return new KafkaProducer<>(cfg, new StringSerializer(), new StringSerializer());
    }

    /** Consumer tự commit bằng tay, đọc từ đầu topic nếu group chưa có offset. */
    static KafkaConsumer<String, String> consumer(String group, Map<String, Object> extra) {
        Map<String, Object> cfg = new HashMap<>(Map.of(
                "bootstrap.servers", servers(),
                "group.id", group,
                "enable.auto.commit", false,
                "auto.offset.reset", "earliest"));
        cfg.putAll(extra);
        return new KafkaConsumer<>(cfg, new StringDeserializer(), new StringDeserializer());
    }

    /** Đọc tới khi đủ {@code count} bản tin hoặc hết giờ. */
    static List<ConsumerRecord<String, String>> read(KafkaConsumer<String, String> consumer, int count,
                                                     Duration timeout) {
        List<ConsumerRecord<String, String>> result = new ArrayList<>();
        long deadline = System.nanoTime() + timeout.toNanos();
        while (result.size() < count && System.nanoTime() < deadline) {
            consumer.poll(Duration.ofMillis(200)).forEach(result::add);
        }
        return result;
    }

    static void say(String text) {
        System.out.println(">> " + text);
    }
}
