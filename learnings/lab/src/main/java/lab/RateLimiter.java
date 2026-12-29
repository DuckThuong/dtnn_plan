package lab;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.data.redis.core.script.RedisScript;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.List;

/** Đếm theo cửa sổ cố định. Trong dự án: RateLimitService (có thêm xử lý khi Redis chết). */
@Component
public class RateLimiter {

    /** INCR và EXPIRE nằm trong một script nên không thể chết giữa chừng để lại khoá sống mãi. */
    private static final RedisScript<Long> SCRIPT = new DefaultRedisScript<>("""
            local c = redis.call('INCR', KEYS[1])
            if c == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
            return c
            """, Long.class);

    private final StringRedisTemplate redis;
    private final int limit;
    private final Duration window;

    public RateLimiter(StringRedisTemplate redis, @Value("${lab.rate-limit}") int limit,
                       @Value("${lab.rate-window}") Duration window) {
        this.redis = redis;
        this.limit = limit;
        this.window = window;
    }

    public boolean allow(String clientId) {
        Long count = redis.execute(SCRIPT, List.of("ratelimit:" + clientId), String.valueOf(window.toSeconds()));
        return count != null && count <= limit;
    }
}
