package lab;

import com.github.fppt.jedismock.RedisServer;
import org.apache.kafka.clients.consumer.Consumer;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.kafka.core.ConsumerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.test.context.EmbeddedKafka;
import org.springframework.kafka.test.utils.KafkaTestUtils;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Duration;
import java.util.List;
import java.util.function.BooleanSupplier;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Mỗi test là một khái niệm trong bài học. */
@SpringBootTest(properties = "lab.rate-window=60s")
@AutoConfigureMockMvc
@EmbeddedKafka(partitions = 3)
class LabFlowTest {

    private static final String TOPIC = "lab.voucher.cancelled.v1";
    private static final RedisServer REDIS = startRedis();

    @Autowired MockMvc mvc;
    @Autowired CardService cards;
    @Autowired CardStore store;
    @Autowired StringRedisTemplate redis;
    @Autowired VoucherCancelledPublisher publisher;
    @Autowired KafkaTemplate<String, String> kafka;
    @Autowired ConsumerFactory<String, String> consumers;

    @DynamicPropertySource
    static void redisProps(DynamicPropertyRegistry registry) {
        registry.add("spring.data.redis.host", REDIS::getHost);
        registry.add("spring.data.redis.port", REDIS::getBindPort);
    }

    @AfterAll
    static void stopRedis() throws Exception {
        REDIS.stop();
    }

    @Test
    @DisplayName("Kafka: huỷ phiếu -> consumer huỷ thẻ và xoá cache")
    void cancelFlow() throws Exception {
        assertThat(cards.getStatus("PNK-1")).isEqualTo("ACTIVE");

        mvc.perform(post("/vouchers/PNK-1/cancel").param("reason", "Nhập sai")).andExpect(status().isAccepted());

        waitUntil(() -> "CANCELLED".equals(store.findStatus("PNK-1"))
                && !redis.hasKey(CardService.cacheKey("PNK-1")));
        assertThat(cards.getStatus("PNK-1")).isEqualTo("CANCELLED");
    }

    @Test
    @DisplayName("Kafka: cùng key thì luôn cùng partition")
    void sameKeySamePartition() throws Exception {
        int first = publisher.publish(new VoucherCancelledEvent("PNK-2", "a")).get().getRecordMetadata().partition();
        int second = publisher.publish(new VoucherCancelledEvent("PNK-2", "b")).get().getRecordMetadata().partition();
        assertThat(second).isEqualTo(first);
    }

    @Test
    @DisplayName("Idempotent: xử lý trùng thì lần 2 không đổi gì")
    void duplicateIsHarmless() {
        assertThat(cards.cancel("PNK-3")).isTrue();
        assertThat(cards.cancel("PNK-3")).isFalse();
        assertThat(store.findStatus("PNK-3")).isEqualTo("CANCELLED");
    }

    @Test
    @DisplayName("DLT: lỗi nghiệp vụ và JSON hỏng đều sang topic -dlt")
    void failuresGoToDeadLetter() throws Exception {
        try (Consumer<String, String> dlt = consumers.createConsumer("dlt-reader", "")) {
            dlt.subscribe(List.of(TOPIC + "-dlt"));
            publisher.publish(new VoucherCancelledEvent("LOI-1", "x")).get();
            ConsumerRecord<String, String> business =
                    KafkaTestUtils.getSingleRecord(dlt, TOPIC + "-dlt", Duration.ofSeconds(20));
            assertThat(business.key()).isEqualTo("LOI-1");

            kafka.send(TOPIC, "HONG-1", "{day khong phai json").get();
            ConsumerRecord<String, String> broken =
                    KafkaTestUtils.getSingleRecord(dlt, TOPIC + "-dlt", Duration.ofSeconds(20));
            assertThat(broken.key()).isEqualTo("HONG-1");
        }
    }

    @Test
    @DisplayName("Redis: sửa thẳng DB thì cache vẫn trả dữ liệu cũ tới khi hết TTL hoặc bị xoá")
    void staleCache() {
        assertThat(cards.getStatus("PNK-4")).isEqualTo("ACTIVE");
        store.saveStatus("PNK-4", "CANCELLED");

        assertThat(cards.getStatus("PNK-4")).as("dữ liệu cũ").isEqualTo("ACTIVE");
        assertThat(redis.getExpire(CardService.cacheKey("PNK-4"))).isBetween(1L, 60L);

        redis.delete(CardService.cacheKey("PNK-4"));
        assertThat(cards.getStatus("PNK-4")).isEqualTo("CANCELLED");
    }

    @Test
    @DisplayName("Redis: quá 5 lượt trong cửa sổ thì nhận 429, client khác không bị ảnh hưởng")
    void rateLimit() throws Exception {
        for (int i = 0; i < 5; i++) {
            mvc.perform(get("/cards/PNK-5").header("X-Client", "a")).andExpect(status().isOk())
                    .andExpect(jsonPath("$.status").value("ACTIVE"));
        }
        mvc.perform(get("/cards/PNK-5").header("X-Client", "a")).andExpect(status().isTooManyRequests());
        mvc.perform(get("/cards/PNK-5").header("X-Client", "b")).andExpect(status().isOk());
    }

    @Test
    @DisplayName("K8s: có sẵn endpoint cho liveness và readiness")
    void probes() throws Exception {
        mvc.perform(get("/actuator/health/liveness")).andExpect(status().isOk());
        mvc.perform(get("/actuator/health/readiness")).andExpect(status().isOk());
    }

    private static RedisServer startRedis() {
        try {
            return RedisServer.newRedisServer().start();
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private static void waitUntil(BooleanSupplier condition) throws InterruptedException {
        long deadline = System.nanoTime() + Duration.ofSeconds(20).toNanos();
        while (!condition.getAsBoolean()) {
            assertThat(System.nanoTime()).as("quá 20 giây chưa đạt").isLessThan(deadline);
            Thread.sleep(100);
        }
    }
}
