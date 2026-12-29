package lab.experiments;

import com.github.fppt.jedismock.RedisServer;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.data.redis.connection.lettuce.LettuceConnectionFactory;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Supplier;

import static lab.experiments.KafkaLab.say;
import static org.assertj.core.api.Assertions.assertThat;

/** R1–R5: những lỗi kinh điển khi dùng Redis và cách sửa. */
class RedisExperimentsTest {

    private static RedisServer server;
    private static LettuceConnectionFactory connections;
    private static StringRedisTemplate redis;

    @BeforeAll
    static void start() throws Exception {
        server = RedisServer.newRedisServer().start();
        connections = new LettuceConnectionFactory(server.getHost(), server.getBindPort());
        connections.afterPropertiesSet();
        connections.start();
        redis = new StringRedisTemplate(connections);
    }

    @AfterAll
    static void stop() throws Exception {
        connections.destroy();
        server.stop();
    }

    // ---------------------------------------------------------------- R1

    @Test
    @DisplayName("R1 cache stampede: khoá nóng hết hạn, 50 request cùng dồn vào DB; có khoá thì chỉ 1")
    void stampede() throws Exception {
        AtomicInteger naiveDbCalls = new AtomicInteger();
        run50(() -> naive("r1:naive", naiveDbCalls));

        AtomicInteger lockedDbCalls = new AtomicInteger();
        run50(() -> singleFlight("r1:locked", lockedDbCalls));

        say("cache-aside thường: " + naiveDbCalls + " lần đọc DB; có khoá: " + lockedDbCalls + " lần");
        assertThat(naiveDbCalls.get()).isGreaterThan(10);
        assertThat(lockedDbCalls).hasValue(1);
    }

    private String naive(String key, AtomicInteger dbCalls) {
        String cached = redis.opsForValue().get(key);
        if (cached != null) {
            return cached;
        }
        String value = slowDb(dbCalls);
        redis.opsForValue().set(key, value, Duration.ofSeconds(30));
        return value;
    }

    /** Chỉ người lấy được khoá mới đọc DB, người khác chờ rồi đọc lại cache. */
    private String singleFlight(String key, AtomicInteger dbCalls) {
        for (int attempt = 0; attempt < 100; attempt++) {
            String cached = redis.opsForValue().get(key);
            if (cached != null) {
                return cached;
            }
            String token = UUID.randomUUID().toString();
            if (Boolean.TRUE.equals(redis.opsForValue().setIfAbsent(key + ":lock", token, Duration.ofSeconds(5)))) {
                try {
                    String again = redis.opsForValue().get(key);   // người trước có thể vừa nạp xong
                    if (again != null) {
                        return again;
                    }
                    String value = slowDb(dbCalls);
                    redis.opsForValue().set(key, value, Duration.ofSeconds(30));
                    return value;
                } finally {
                    safeUnlock(key + ":lock", token);
                }
            }
            sleep(20);
        }
        return slowDb(dbCalls);   // chờ quá lâu thì tự đọc DB, không treo người dùng
    }

    // ---------------------------------------------------------------- R2

    @Test
    @DisplayName("R2 khoá phân tán: DEL thẳng tay sẽ xoá nhầm khoá của người khác")
    void unlockMustCheckOwner() {
        // A giữ khoá 100 ms nhưng làm việc lâu hơn; khoá hết hạn, B lấy được
        redis.opsForValue().set("r2:lock", "A", Duration.ofMillis(100));
        sleep(200);
        assertThat(redis.opsForValue().setIfAbsent("r2:lock", "B", Duration.ofSeconds(30))).isTrue();

        assertThat(safeUnlock("r2:lock", "A")).isFalse();
        assertThat(redis.opsForValue().get("r2:lock")).isEqualTo("B");
        say("A trả khoá có kiểm tra chủ: khoá của B còn nguyên");

        redis.delete("r2:lock");   // cách sai: A xong việc, DEL luôn
        assertThat(redis.opsForValue().setIfAbsent("r2:lock", "C", Duration.ofSeconds(30))).isTrue();
        say("A DEL thẳng tay: C vào được trong khi B vẫn đang làm => 2 người cùng giữ khoá");
    }

    private static final DefaultRedisScript<Long> UNLOCK = new DefaultRedisScript<>("""
            if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) end
            return 0
            """, Long.class);

    private static boolean safeUnlock(String key, String token) {
        return Long.valueOf(1).equals(redis.execute(UNLOCK, List.of(key), token));
    }

    // ---------------------------------------------------------------- R3

    @Test
    @DisplayName("R3 cache-aside vẫn có kẽ hở: người đọc chậm ghi đè dữ liệu cũ SAU khi cache đã bị xoá")
    void slowReaderWritesStaleValue() {
        String[] db = {"ACTIVE"};

        // Cách thường: khoá cố định
        String readByA = db[0];                        // A hụt cache, đọc DB được ACTIVE rồi bị khựng
        db[0] = "CANCELLED";                           // B sửa DB
        redis.delete("r3:card");                       // B xoá cache
        redis.opsForValue().set("r3:card", readByA);   // A tỉnh lại, ghi giá trị cũ
        assertThat(redis.opsForValue().get("r3:card")).isEqualTo("ACTIVE");
        say("khoá cố định: DB = CANCELLED nhưng cache = ACTIVE tới khi hết TTL");

        // Cách của dự án (DataPermissionCacheHelper): khoá mang số thế hệ, sửa dữ liệu thì tăng thế hệ
        db[0] = "ACTIVE";
        redis.opsForValue().set("r3:gen", "1");
        String keyOfA = "r3:card:" + redis.opsForValue().get("r3:gen");   // A tính khoá TRƯỚC khi đọc DB
        readByA = db[0];
        db[0] = "CANCELLED";
        redis.opsForValue().increment("r3:gen");                         // B sửa DB rồi tăng thế hệ
        redis.opsForValue().set(keyOfA, readByA);                        // A ghi vào khoá thế hệ CŨ
        String current = redis.opsForValue().get("r3:card:" + redis.opsForValue().get("r3:gen"));
        assertThat(current).isNull();
        say("khoá theo thế hệ: giá trị cũ rơi vào khoá không ai đọc nữa, lần sau đọc lại DB");
    }

    // ---------------------------------------------------------------- R4

    private static final DefaultRedisScript<Long> FIXED = new DefaultRedisScript<>("""
            local c = redis.call('INCR', KEYS[1])
            if c == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end
            return c
            """, Long.class);

    /** KEYS[1] tập lượt gọi; ARGV: thời điểm (ms), cửa sổ (ms), giới hạn, mã lượt gọi. */
    private static final DefaultRedisScript<Long> SLIDING = new DefaultRedisScript<>("""
            local now = tonumber(ARGV[1])
            redis.call('ZREMRANGEBYSCORE', KEYS[1], 0, now - tonumber(ARGV[2]))
            if redis.call('ZCARD', KEYS[1]) >= tonumber(ARGV[3]) then return 0 end
            redis.call('ZADD', KEYS[1], now, ARGV[4])
            redis.call('PEXPIRE', KEYS[1], ARGV[2])
            return 1
            """, Long.class);

    @Test
    @DisplayName("R4 giới hạn 5 lượt/10 giây: cửa sổ cố định để lọt 10 lượt quanh biên, cửa sổ trượt chỉ 5")
    void fixedVersusSlidingWindow() {
        int fixed = 0;
        int sliding = 0;
        // 5 lượt ở giây 9,5 và 5 lượt ở giây 10,5 (thời gian truyền vào nên không phải chờ thật)
        for (long now : new long[]{9_500, 10_500}) {
            for (int i = 0; i < 5; i++) {
                Long count = redis.execute(FIXED, List.of("r4:fixed:" + now / 10_000), "10000");
                fixed += count <= 5 ? 1 : 0;
                sliding += redis.execute(SLIDING, List.of("r4:sliding"), String.valueOf(now), "10000", "5",
                        now + "-" + i).intValue();
            }
        }
        say("trong 1 giây quanh biên: cửa sổ cố định cho qua " + fixed + ", cửa sổ trượt cho qua " + sliding);
        assertThat(fixed).isEqualTo(10);
        assertThat(sliding).isEqualTo(5);
    }

    // ---------------------------------------------------------------- R5

    @Test
    @DisplayName("R5 Pub/Sub: không ai đang nghe thì tin mất luôn")
    void pubSubDoesNotStore() {
        Long receivers = redis.convertAndSend("r5:channel", "xoá cache đi");
        say("số node nhận được: " + receivers + " => node khởi động sau đó không bao giờ biết tin này");
        assertThat(receivers).isZero();
    }

    // ---------------------------------------------------------------- đồ nghề

    private static void run50(Supplier<String> task) throws Exception {
        CountDownLatch go = new CountDownLatch(1);
        try (var pool = Executors.newFixedThreadPool(50)) {
            List<Future<String>> futures = new ArrayList<>();
            for (int i = 0; i < 50; i++) {
                futures.add(pool.submit(() -> {
                    go.await();
                    return task.get();
                }));
            }
            go.countDown();
            for (Future<String> f : futures) {
                assertThat(f.get()).isEqualTo("dữ liệu");
            }
        }
    }

    private static String slowDb(AtomicInteger calls) {
        calls.incrementAndGet();
        sleep(200);
        return "dữ liệu";
    }

    private static void sleep(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }
}
