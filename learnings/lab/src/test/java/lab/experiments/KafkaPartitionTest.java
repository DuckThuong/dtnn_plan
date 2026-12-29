package lab.experiments;

import org.apache.kafka.clients.consumer.KafkaConsumer;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static lab.experiments.KafkaLab.consumer;
import static lab.experiments.KafkaLab.createTopic;
import static lab.experiments.KafkaLab.producer;
import static lab.experiments.KafkaLab.read;
import static lab.experiments.KafkaLab.say;
import static org.assertj.core.api.Assertions.assertThat;

/** K5–K7: partition, group và transaction. */
class KafkaPartitionTest {

    @Test
    @DisplayName("K5 tăng 3 lên 4 partition => khoảng 75% key đổi chỗ, mất thứ tự với bản tin cũ")
    void addingPartitionsMovesKeys() throws Exception {
        createTopic("k5-3", 3);
        createTopic("k5-4", 4);
        int total = 2000;
        int moved = 0;
        try (var producer = producer(Map.of())) {
            for (int i = 0; i < total; i++) {
                var before = producer.send(new ProducerRecord<>("k5-3", "PNK-" + i, "x"));
                var after = producer.send(new ProducerRecord<>("k5-4", "PNK-" + i, "x"));
                if (i == total - 1) {
                    producer.flush();
                }
                PENDING.add(List.of(before, after));
            }
            for (var pair : PENDING) {
                if (pair.get(0).get().partition() != pair.get(1).get().partition()) {
                    moved++;
                }
            }
        }
        double percent = 100.0 * moved / total;
        say("%d/%d key (%.0f%%) sang partition khác".formatted(moved, total, percent));
        assertThat(percent).isBetween(70.0, 80.0);
    }

    private static final List<List<java.util.concurrent.Future<org.apache.kafka.clients.producer.RecordMetadata>>>
            PENDING = new ArrayList<>();

    @Test
    @DisplayName("K6 topic 3 partition, group 4 consumer => 1 consumer không có việc")
    void moreConsumersThanPartitions() throws Exception {
        createTopic("k6", 3);
        List<KafkaConsumer<String, String>> group = new ArrayList<>();
        try {
            for (int i = 0; i < 4; i++) {
                var c = consumer("g-k6", Map.of());
                c.subscribe(List.of("k6"));
                group.add(c);
            }
            long deadline = System.nanoTime() + Duration.ofSeconds(40).toNanos();
            List<Integer> sizes = List.of();
            while (System.nanoTime() < deadline) {
                group.forEach(c -> c.poll(Duration.ofMillis(100)));
                sizes = group.stream().map(c -> c.assignment().size()).sorted().toList();
                if (sizes.equals(List.of(0, 1, 1, 1))) {
                    break;
                }
            }
            say("số partition mỗi consumer giữ: " + sizes);
            assertThat(sizes).containsExactly(0, 1, 1, 1);
        } finally {
            group.forEach(KafkaConsumer::close);
        }
    }

    @Test
    @DisplayName("K7 transaction: bản tin đã abort vẫn nằm trong log, chỉ read_committed mới không thấy")
    void abortedMessagesNeedReadCommitted() throws Exception {
        createTopic("k7", 1);
        try (var producer = producer(Map.of("transactional.id", "tx-k7"))) {
            producer.initTransactions();
            producer.beginTransaction();
            producer.send(new ProducerRecord<>("k7", "HUY-BO", "x")).get();
            producer.abortTransaction();
            producer.beginTransaction();
            producer.send(new ProducerRecord<>("k7", "THAT", "x"));
            producer.commitTransaction();
        }
        List<String> dirty;
        List<String> clean;
        try (var c = consumer("g-k7-u", Map.of("isolation.level", "read_uncommitted"))) {
            c.subscribe(List.of("k7"));
            dirty = read(c, 2, Duration.ofSeconds(20)).stream().map(r -> r.key()).toList();
        }
        try (var c = consumer("g-k7-c", Map.of("isolation.level", "read_committed"))) {
            c.subscribe(List.of("k7"));
            clean = read(c, 2, Duration.ofSeconds(4)).stream().map(r -> r.key()).toList();
        }
        say("read_uncommitted (mặc định) thấy " + dirty + ", read_committed thấy " + clean);
        assertThat(dirty).containsExactly("HUY-BO", "THAT");
        assertThat(clean).containsExactly("THAT");
    }
}
