package lab.experiments;

import org.apache.kafka.clients.consumer.CommitFailedException;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.kafka.core.DefaultKafkaConsumerFactory;
import org.springframework.kafka.listener.ContainerProperties;
import org.springframework.kafka.listener.KafkaMessageListenerContainer;
import org.springframework.kafka.listener.MessageListener;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import static lab.experiments.KafkaLab.consumer;
import static lab.experiments.KafkaLab.createTopic;
import static lab.experiments.KafkaLab.producer;
import static lab.experiments.KafkaLab.read;
import static lab.experiments.KafkaLab.say;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** K1–K4: khi nào bản tin bị TRÙNG, khi nào bị MẤT. */
class KafkaDeliveryTest {

    private static final Duration WAIT = Duration.ofSeconds(20);

    @Test
    @DisplayName("K1 at-least-once: xử lý xong, chết trước khi commit => bản tin được giao LẠI")
    void crashBeforeCommitRedelivers() throws Exception {
        createTopic("k1", 1);
        send("k1", "PNK-1", "huỷ");

        try (var first = consumer("g-k1", Map.of())) {
            first.subscribe(List.of("k1"));
            say("consumer A nhận " + read(first, 1, WAIT).size() + " bản tin, xử lý xong, CHẾT trước khi commit");
        }
        try (var second = consumer("g-k1", Map.of())) {
            second.subscribe(List.of("k1"));
            List<ConsumerRecord<String, String>> again = read(second, 1, WAIT);
            say("consumer B nhận lại offset " + again.getFirst().offset() + " => phải idempotent");
            assertThat(again).singleElement().satisfies(r -> assertThat(r.key()).isEqualTo("PNK-1"));
        }
    }

    @Test
    @DisplayName("K2 at-most-once: commit trước, chết trước khi xử lý => bản tin MẤT")
    void commitBeforeProcessingLoses() throws Exception {
        createTopic("k2", 1);
        send("k2", "PNK-1", "huỷ");

        try (var first = consumer("g-k2", Map.of())) {
            first.subscribe(List.of("k2"));
            read(first, 1, WAIT);
            first.commitSync();
            say("consumer A commit rồi CHẾT, chưa kịp xử lý");
        }
        try (var second = consumer("g-k2", Map.of())) {
            second.subscribe(List.of("k2"));
            int received = read(second, 1, Duration.ofSeconds(4)).size();
            say("consumer B nhận " + received + " bản tin => mất hẳn");
            assertThat(received).isZero();
        }
    }

    @Test
    @DisplayName("K3 xử lý quá max.poll.interval.ms => bị đuổi khỏi group, người khác xử lý trùng, commit thất bại")
    void slowConsumerIsKickedOut() throws Exception {
        createTopic("k3", 1);
        send("k3", "PNK-1", "huỷ");

        // Mặc định session.timeout.ms = 45 giây: đo thực tế B phải chờ khoảng 41 giây. Hạ xuống 6 giây cho nhanh.
        try (var slow = consumer("g-k3", Map.of("max.poll.interval.ms", 2000,
                "session.timeout.ms", 6000, "heartbeat.interval.ms", 1000));
             var other = consumer("g-k3", Map.of())) {
            slow.subscribe(List.of("k3"));
            assertThat(read(slow, 1, WAIT)).hasSize(1);
            say("consumer A xử lý 4 giây trong khi max.poll.interval.ms = 2 giây");
            Thread.sleep(4000);

            long start = System.nanoTime();
            other.subscribe(List.of("k3"));
            assertThat(read(other, 1, WAIT)).hasSize(1);
            say("consumer B chờ %.1f giây rồi nhận CÙNG bản tin đó".formatted((System.nanoTime() - start) / 1e9));

            assertThatThrownBy(slow::commitSync).isInstanceOf(CommitFailedException.class);
            say("consumer A commit => CommitFailedException");
        }
    }

    @Test
    @DisplayName("K4 Spring Kafka mặc định: bản tin lỗi giao 10 lần rồi BỎ QUA, trong lúc đó partition bị chặn")
    void springDefaultErrorHandlerGivesUp() throws Exception {
        createTopic("k4", 1);
        send("k4", "HONG", "x");
        send("k4", "TOT", "x");

        AtomicInteger badDeliveries = new AtomicInteger();
        AtomicInteger badCountWhenGoodArrived = new AtomicInteger(-1);
        CountDownLatch good = new CountDownLatch(1);

        ContainerProperties props = new ContainerProperties("k4");
        props.setMessageListener((MessageListener<String, String>) r -> {
            if ("HONG".equals(r.key())) {
                badDeliveries.incrementAndGet();
                throw new IllegalStateException("DB chết");
            }
            badCountWhenGoodArrived.set(badDeliveries.get());
            good.countDown();
        });
        var factory = new DefaultKafkaConsumerFactory<String, String>(Map.of(
                "bootstrap.servers", KafkaLab.servers(), "group.id", "g-k4", "auto.offset.reset", "earliest",
                "key.deserializer", "org.apache.kafka.common.serialization.StringDeserializer",
                "value.deserializer", "org.apache.kafka.common.serialization.StringDeserializer"));
        var container = new KafkaMessageListenerContainer<>(factory, props);   // KHÔNG đặt error handler
        container.start();
        try {
            assertThat(good.await(30, TimeUnit.SECONDS)).isTrue();
        } finally {
            container.stop();
        }
        say("bản tin HONG được giao " + badDeliveries.get() + " lần rồi bị bỏ; bản tin TOT phải chờ tới lúc đó");
        assertThat(badDeliveries).hasValue(10);
        assertThat(badCountWhenGoodArrived).hasValue(10);
    }

    private static void send(String topic, String key, String value) throws Exception {
        try (var producer = producer(Map.of())) {
            producer.send(new ProducerRecord<>(topic, key, value)).get();
        }
    }
}
