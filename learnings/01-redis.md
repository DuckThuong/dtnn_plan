# Bài 1: Redis (tuần 1–2)

Redis là kho key-value nằm trong RAM. Dự án dùng để cache, chặn token đã thu hồi và giới hạn lượt gọi.

## Tuần 1: Cache

### Khái niệm

| Khái niệm | Hiểu ngắn gọn | Tài liệu |
|---|---|---|
| Kiểu dữ liệu | String, Hash, List, Set, Sorted Set | [Data types](https://redis.io/docs/latest/develop/data-types/) |
| TTL | Khoá tự mất sau một khoảng thời gian | [EXPIRE](https://redis.io/docs/latest/commands/expire/) |
| Cache-aside | Đọc cache; không có thì đọc DB rồi ghi lại vào cache | [Spring Cache](https://docs.spring.io/spring-framework/reference/integration/cache.html) |
| Xoá cache | Ghi DB xong thì xoá khoá, lần đọc sau tự nạp lại | [Spring Data Redis](https://docs.spring.io/spring-data/redis/reference/) |

### Code mẫu

[CardService.java](lab/src/main/java/lab/CardService.java), hàm `getStatus`:

```java
String cached = redis.opsForValue().get(key);
if (cached != null) return cached;             // CACHE HIT
String status = store.findStatus(voucherId);   // CACHE MISS: đọc DB
redis.opsForValue().set(key, status, ttl);     // ghi lại, có TTL
return status;
```

### Trong dự án

- [ApDomainServiceImpl.java:283](../../code/backend/common/src/main/java/vn/gov/gdsr/speccore/businesscommon/service/impl/ApDomainServiceImpl.java#L283): cùng ý tưởng nhưng dùng `@Cacheable`; khi ghi thì `@CacheEvict` ở [dòng 79](../../code/backend/common/src/main/java/vn/gov/gdsr/speccore/businesscommon/service/impl/ApDomainServiceImpl.java#L79).
- [NamespacedKeySerializer.java:27](../../code/backend/library/lib-cache/src/main/java/vn/gov/gdsr/speccore/cache/support/NamespacedKeySerializer.java#L27): tự gắn tiền tố `dtqg:<env>:<domain>:` vào mọi khoá, nên code không tự ghép.
- [DataPermissionCacheHelper.java](../../code/backend/category-service/src/main/java/vn/gov/gdsr/speccore/category/service/impl/DataPermissionCacheHelper.java): cache 2 tầng, trong RAM của service và Redis.

### Thực hành

1. Gọi `GET /cards/PNK-1` hai lần, xem log `CACHE MISS` rồi `CACHE HIT`.
2. Đợi hơn 60 giây, gọi lại. Vì sao lại `MISS`?
3. Đọc test `staleCache` trong [LabFlowTest](lab/src/test/java/lab/LabFlowTest.java): sửa thẳng DB thì cache vẫn trả dữ liệu cũ.
4. Bỏ dòng `redis.delete(...)` trong `cancel`, chạy lại `gradlew test`. Test nào đỏ, vì sao? Xong thì trả lại như cũ.

### Câu hỏi

1. Chạy script SQL sửa thẳng bảng `AP_DOMAIN`, màn hình vẫn hiện giá trị cũ. Vì sao?
2. Vì sao sửa DB rồi **xoá** cache, mà không **ghi đè** giá trị mới vào cache?

<details><summary>Đáp án</summary>

1. SQL không đi qua hàm có `@CacheEvict`, nên khoá `apDomains` còn sống tới khi hết TTL hoặc có người xoá cache.
2. Hai người cùng sửa thì thứ tự ghi cache có thể ngược với thứ tự ghi DB, cache giữ giá trị sai. Xoá thì lần đọc sau lấy lại từ DB, khả năng sai thấp hơn nhiều.

</details>

## Tuần 2: Lua, Pub/Sub, khi Redis chết

### Khái niệm

| Khái niệm | Hiểu ngắn gọn | Tài liệu |
|---|---|---|
| Script Lua | Gộp nhiều lệnh thành một bước, không ai chen giữa | [EVAL](https://redis.io/docs/latest/develop/programmability/eval-intro/) |
| `SET NX EX` | Chỉ ghi khi khoá chưa có, kèm TTL | [SET](https://redis.io/docs/latest/commands/set/) |
| Pub/Sub | Phát tin cho ai đang nghe; ai vắng mặt thì mất tin | [Pub/Sub](https://redis.io/docs/latest/develop/pubsub/) |
| Fail-open / fail-closed | Redis chết thì cho qua, hay chặn lại | – |

### Code mẫu

[RateLimiter.java](lab/src/main/java/lab/RateLimiter.java):

```lua
local c = redis.call('INCR', KEYS[1])
if c == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
return c
```

### Trong dự án

- [RateLimitService.java:37](../../code/backend/data-api-service/src/main/java/vn/gov/gdsr/speccore/dataapi/service/RateLimitService.java#L37): cùng script, thêm nhánh cứu khoá bị mất TTL. [Dòng 99](../../code/backend/data-api-service/src/main/java/vn/gov/gdsr/speccore/dataapi/service/RateLimitService.java#L99): Redis lỗi thì cho qua và tạm bỏ qua Redis một lúc.
- [InMemInvalidationListener.java:58](../../code/backend/library/lib-cache/src/main/java/vn/gov/gdsr/speccore/cache/listener/InMemInvalidationListener.java#L58): dùng Pub/Sub báo mọi node xoá cache trong RAM.

### Thực hành

1. Gọi `GET /cards/PNK-9` 6 lần trong 10 giây, lần thứ 6 nhận lỗi 429.
2. Thêm fail-open cho `RateLimiter`: Redis lỗi thì trả `true` và ghi log WARN.
3. Viết thêm bản cửa sổ trượt bằng Sorted Set (`ZADD`, `ZREMRANGEBYSCORE`, `ZCARD`), kèm test.

### Câu hỏi

1. Nếu gọi `INCR` rồi `EXPIRE` bằng 2 lệnh rời thì có thể hỏng thế nào?
2. Giới hạn 5 lượt / 10 giây theo cửa sổ cố định: tối đa bao nhiêu lượt lọt qua trong khoảng 1 giây?
3. Danh sách chặn token đã thu hồi nên fail-open hay fail-closed?

<details><summary>Đáp án</summary>

1. Ứng dụng chết sau `INCR`, trước `EXPIRE`: khoá sống mãi, client bị chặn vĩnh viễn khi vượt giới hạn.
2. 10 lượt: 5 lượt cuối cửa sổ trước và 5 lượt đầu cửa sổ sau.
3. Phải đánh đổi: fail-open thì token đã thu hồi có thể dùng lại; fail-closed thì Redis chết là không ai vào được. Bảo mật thường nghiêng về fail-closed, hoặc để token sống ngắn để giảm rủi ro.

</details>
