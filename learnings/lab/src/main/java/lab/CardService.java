package lab;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
public class CardService {

    private static final Logger log = LoggerFactory.getLogger(CardService.class);

    private final CardStore store;
    private final StringRedisTemplate redis;
    private final Duration ttl;

    public CardService(CardStore store, StringRedisTemplate redis, @Value("${lab.cache-ttl}") Duration ttl) {
        this.store = store;
        this.redis = redis;
        this.ttl = ttl;
    }

    /** CACHE-ASIDE: đọc cache, không có thì đọc DB rồi ghi lại vào cache kèm TTL. */
    public String getStatus(String voucherId) {
        String key = cacheKey(voucherId);
        String cached = redis.opsForValue().get(key);
        if (cached != null) {
            log.info("CACHE HIT  {}", key);
            return cached;
        }
        log.info("CACHE MISS {}", key);
        String status = store.findStatus(voucherId);
        redis.opsForValue().set(key, status, ttl);
        return status;
    }

    /**
     * IDEMPOTENT: gọi 1 hay nhiều lần đều cho cùng kết quả, nên Kafka giao trùng cũng không sao.
     *
     * @return true nếu lần gọi này thật sự đổi trạng thái
     */
    public boolean cancel(String voucherId) {
        if (voucherId.startsWith("LOI")) {   // mã cố ý gây lỗi, để xem thử lại và DLT
            throw new IllegalStateException("Lỗi giả lập khi huỷ thẻ của phiếu " + voucherId);
        }
        boolean changed = !"CANCELLED".equals(store.findStatus(voucherId));
        if (changed) {
            store.saveStatus(voucherId, "CANCELLED");
        }
        // Luôn xoá cache, kể cả khi đã huỷ: lần trước có thể ghi DB xong rồi chết trước khi xoá cache
        redis.delete(cacheKey(voucherId));
        return changed;
    }

    static String cacheKey(String voucherId) {
        return "cache:card:" + voucherId;
    }
}
