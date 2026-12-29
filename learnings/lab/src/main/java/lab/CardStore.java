package lab;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Repository;

/**
 * GIẢ LẬP bảng thẻ kho trong DB. Để ở Redis (khoá "db:*") cho lab gọn và nhiều pod cùng thấy một dữ liệu.
 * Ứng dụng thật thì đây là Oracle.
 */
@Repository
public class CardStore {

    private final StringRedisTemplate redis;

    public CardStore(StringRedisTemplate redis) {
        this.redis = redis;
    }

    public String findStatus(String voucherId) {
        String status = redis.opsForValue().get("db:card:" + voucherId);
        return status == null ? "ACTIVE" : status;
    }

    public void saveStatus(String voucherId, String status) {
        redis.opsForValue().set("db:card:" + voucherId, status);
    }
}
