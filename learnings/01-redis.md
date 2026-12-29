# Bài 1: Redis (tuần 1–2)

**Học xong bài này làm được:** giải thích Redis nhanh nhờ đâu và chậm khi nào; thiết kế cache không trả dữ liệu cũ quá lâu; viết khoá phân tán đúng; đọc code cache của dự án và chỉ ra điểm yếu.

Tuần 1: mục 1–4. Tuần 2: mục 5–11.

---

## 1. Bên trong Redis

### Một luồng xử lý lệnh

Redis giữ dữ liệu trong RAM và chạy lệnh **lần lượt trên một luồng**. Từ đó suy ra gần hết các tính chất của nó:

| Hệ quả | Ý nghĩa khi viết code |
|---|---|
| Mỗi lệnh là nguyên tử | `INCR` từ 100 client cùng lúc vẫn đếm đúng, không cần khoá |
| Hai lệnh liền nhau thì **không** nguyên tử | `GET` rồi `SET` có người khác chen giữa; cần Lua hoặc `SET NX` |
| Một lệnh chậm chặn **mọi** client | `KEYS *` trên vài triệu khoá làm cả hệ thống đứng theo |

Khi đọc tài liệu lệnh, để ý độ phức tạp. `GET` là O(1). `KEYS`, `SMEMBERS` tập lớn, `HGETALL` hash lớn, `DEL` một khoá khổng lồ đều là O(N).

| Đừng dùng trên hệ thống thật | Thay bằng |
|---|---|
| `KEYS cache:*` | `SCAN` (duyệt từng đoạn nhỏ) |
| `DEL` khoá rất lớn | `UNLINK` (giải phóng RAM ở luồng nền) |
| `SMEMBERS` tập lớn | `SSCAN` |

### Mạng mới là phần chậm

Redis xử lý một lệnh đơn giản rất nhanh, còn một vòng đi về qua mạng thường lâu hơn nhiều lần. Vòng lặp 1.000 lần `GET` là 1.000 vòng mạng.

```java
// Chậm: 1000 vòng mạng
for (String id : ids) redis.opsForValue().get("card:" + id);

// Nhanh: 1 vòng mạng
redis.opsForValue().multiGet(ids.stream().map(id -> "card:" + id).toList());
```

Đây cũng là lý do `DataPermissionCacheHelper` có thêm một lớp cache trong RAM của service: giá trị đó được hỏi ở **mọi** câu SQL.

Tài liệu: [Diagnosing latency](https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/latency/)

---

## 2. Chọn kiểu dữ liệu

| Kiểu | Dùng khi | Ví dụ trong dự án |
|---|---|---|
| String | Một giá trị, bộ đếm, khoá | `blacklist:jwt:<jti>`, `ratelimit:data-api:...` |
| Hash | Đối tượng nhiều trường, hay sửa lẻ từng trường | `RedisHelper.hashSet` |
| Set | Tập không trùng, hỏi "có nằm trong tập không" | `config:audit:enabled` |
| Sorted Set | Xếp hạng, theo thời gian, hàng đợi hẹn giờ | `RedisHelper.delayedEnqueue`: điểm = thời điểm được lấy ra |
| List | Hàng đợi đơn giản | `RedisHelper.queuePush` |
| Stream | Hàng đợi có group, có xác nhận | Có `RedisStreamHelper` trong `lib-cache`, chưa thấy nơi nào gọi |

**Hash hay String chứa JSON?** Luôn đọc cả đối tượng thì String + JSON gọn hơn. Hay sửa một trường thì Hash: với JSON phải đọc, sửa, ghi lại cả cục, hai người cùng sửa thì mất một bên.

Tài liệu: [Data types](https://redis.io/docs/latest/develop/data-types/)

---

## 3. Hết hạn và đầy RAM

### Khoá hết hạn bị xoá lúc nào

Có hai đường ([EXPIRE](https://redis.io/docs/latest/commands/expire/)):

- **Bị động:** ai đó đọc khoá, Redis thấy hết hạn thì xoá và trả về "không có".
- **Chủ động:** Redis định kỳ lấy mẫu các khoá có TTL để dọn.

Nên khoá hết hạn không bị trả nhầm, nhưng **có thể còn chiếm RAM thêm một lúc**.

Bẫy hay gặp: `SET` lại một khoá mà không kèm `EX` thì **mất luôn TTL cũ**, khoá sống mãi. `INCR` thì giữ nguyên TTL.

### Đầy RAM thì sao

`maxmemory` là trần RAM; trên máy 64-bit mặc định **không giới hạn**. Khi chạm trần, `maxmemory-policy` quyết định ([Key eviction](https://redis.io/docs/latest/develop/reference/eviction/)):

| Policy | Hành vi | Hợp với |
|---|---|---|
| `noeviction` | Không xoá gì, **lệnh ghi báo lỗi** | Redis chứa dữ liệu không được mất |
| `allkeys-lru` | Xoá khoá lâu không dùng nhất | Redis chỉ làm cache |
| `volatile-lru` | Chỉ xoá trong số khoá có TTL | Dùng lẫn cache và dữ liệu cần giữ |
| `volatile-ttl` | Xoá khoá sắp hết hạn trước | Ít dùng |

> **Rủi ro khi dùng chung một Redis (suy luận, chưa kiểm tra server).** Dự án để cache (`cache:*`) và danh sách chặn token (`blacklist:*`) chung một Redis. Nếu policy là `allkeys-lru`, lúc đầy RAM Redis có thể xoá cả `blacklist:jwt:*` và token đã thu hồi **dùng lại được**. Khoá `blacklist` cũng có TTL nên `volatile-lru` không tránh được. Nếu là `noeviction` thì lúc đầy RAM, đăng xuất ghi không được. Nên hỏi đội hạ tầng giá trị `maxmemory` và `maxmemory-policy`.

---

## 4. Cache: sáu vấn đề kinh điển

### 4.1. Cache-aside

```
ĐỌC:  cache có? ──có──► trả về
          │không
          ▼
       đọc DB ──► ghi cache kèm TTL ──► trả về

GHI:  ghi DB ──► XOÁ cache (không ghi đè)
```

Code mẫu: [CardService.java](lab/src/main/java/lab/CardService.java). Dự án làm bằng annotation `@Cacheable` và `@CacheEvict`.

**Vì sao xoá chứ không ghi đè?** Hai người cùng sửa:

```
A: ghi DB = 1
B: ghi DB = 2
B: ghi cache = 2
A: ghi cache = 1      ← A chậm mạng. DB = 2, cache = 1, sai tới hết TTL
```

Xoá thì thứ tự nào cũng ra "cache trống", lần đọc sau lấy lại từ DB.

### 4.2. Xoá cache vẫn còn kẽ hở (thí nghiệm R3)

```
A: đọc cache → trống
A: đọc DB → ACTIVE
                          B: ghi DB = CANCELLED
                          B: xoá cache
A: ghi cache = ACTIVE   ← dữ liệu cũ quay lại, sai tới hết TTL
```

Kẽ hở hẹp, nhưng hệ thống đông người thì sẽ gặp. Các cách xử lý:

| Cách | Ưu | Nhược |
|---|---|---|
| TTL ngắn | Đơn giản, tự lành | Vẫn sai trong khoảng TTL |
| Xoá hai lần (xoá, đợi một chút, xoá lại) | Dễ thêm | Phải đoán khoảng đợi |
| **Khoá theo thế hệ** | Đóng kẽ hở của người đọc chậm | Tốn thêm một lần đọc số thế hệ |

Khoá theo thế hệ là cách `DataPermissionCacheHelper` dùng:

```
khoá = eff:<bảng>:<số thế hệ>:<user>
Sửa luật   → INCR số thế hệ → mọi người đọc khoá MỚI
A ghi muộn → ghi vào khoá thế hệ CŨ, không ai đọc nữa, tự hết hạn
```

Lợi thêm: bỏ được cache của **mọi user** bằng một lệnh `INCR`, không phải liệt kê từng khoá.

### 4.3. Cache stampede (thí nghiệm R1)

Khoá nóng hết hạn, tất cả request cùng thấy trống và **cùng dồn vào DB**. Kết quả đo trong lab với 50 request:

```
>> cache-aside thường: 50 lần đọc DB; có khoá: 1 lần
```

Cách chống: chỉ người lấy được khoá mới đọc DB, người khác chờ rồi đọc lại cache. Xem `singleFlight` trong [RedisExperimentsTest](lab/src/test/java/lab/experiments/RedisExperimentsTest.java). Ba chi tiết dễ quên:

1. Lấy được khoá rồi phải **đọc lại cache**, vì người trước có thể vừa nạp xong.
2. Khoá phải có TTL, phòng khi người giữ khoá chết.
3. Chờ quá lâu thì tự đọc DB, không để người dùng treo.

`ApDomainServiceImpl` dùng `@Cacheable(sync = true)` để gộp các luồng cùng hỏi một khoá. Phạm vi gộp là trong một tiến trình hay liên tiến trình còn tuỳ cách dựng cache manager; `lib-cache` có tuỳ chọn locking / non-locking ở [CacheAutoConfig.java:331](../../code/backend/library/lib-cache/src/main/java/vn/gov/gdsr/speccore/cache/config/CacheAutoConfig.java#L331).

### 4.4. Cache penetration: hỏi thứ không tồn tại

Ai đó hỏi liên tục một mã không có trong DB. Cache không bao giờ có nên lần nào cũng xuống DB. Cách chống: **cache cả kết quả rỗng** với TTL ngắn. Dự án bật `cache-null-values: true` trong `backend.yml`.

Mặt trái: vừa hỏi mã X (rỗng, đã cache), ngay sau đó thêm X vào DB, thì vẫn thấy "không có" cho tới khi hết TTL hoặc bị xoá cache.

### 4.5. Cache avalanche: hết hạn hàng loạt

Service khởi động nạp 10.000 khoá cùng TTL 30 phút thì 30 phút sau cả 10.000 khoá cùng hết hạn. Cách chống: cộng một khoảng ngẫu nhiên.

```java
Duration ttl = Duration.ofMinutes(30).plusSeconds(ThreadLocalRandom.current().nextInt(300));
```

### 4.6. Xoá cache trước hay sau commit

Lỗi rất hay gặp trong Spring:

```
B: mở giao dịch, sửa DB (CHƯA commit)
B: xoá cache
A: cache trống → đọc DB → thấy giá trị CŨ (B chưa commit) → ghi cache giá trị cũ
B: commit          ← cache sai tới hết TTL
```

Khác với 4.2, giao dịch càng dài càng dễ dính. Cách đúng là xoá cache trong `afterCommit`. `DataPermissionCacheHelper` đã xử lý và ghi rõ lý do ở hàm [invalidateAfterCommit](../../code/backend/category-service/src/main/java/vn/gov/gdsr/speccore/category/service/impl/DataPermissionCacheHelper.java#L167).

Tài liệu: [Spring Cache](https://docs.spring.io/spring-framework/reference/integration/cache.html) · [Spring Data Redis](https://docs.spring.io/spring-data/redis/reference/)

---

## 5. Lua và giới hạn lượt gọi

### Vì sao cần Lua

```java
Long c = redis.opsForValue().increment(key);
if (c == 1) redis.expire(key, window);     // service chết NGAY TRƯỚC dòng này → khoá sống mãi
```

Khoá sống mãi thì bộ đếm không bao giờ về 0, client bị chặn vĩnh viễn. Gộp vào script Lua thì Redis chạy trọn một mạch.

Hai lưu ý: Lua của Redis **không rollback** (lỗi ở dòng 3 thì dòng 1 và 2 đã ghi rồi), và script dài cũng chặn mọi client như lệnh chậm.

### Bốn kiểu giới hạn

| Kiểu | Cách làm | Nhược |
|---|---|---|
| Cửa sổ cố định | `INCR` + `EXPIRE` | Lọt gấp đôi quanh biên |
| Cửa sổ trượt | Sorted Set lưu từng lượt | Tốn RAM theo số lượt |
| Trượt xấp xỉ | Lấy tỉ lệ của 2 cửa sổ cố định | Sai số nhỏ |
| Token bucket | Thùng đầy dần, mỗi lượt lấy 1 | Cho phép dồn cục trong mức định trước |

Thí nghiệm R4, giới hạn 5 lượt / 10 giây, gọi 5 lượt ở giây 9,5 và 5 lượt ở giây 10,5:

```
>> trong 1 giây quanh biên: cửa sổ cố định cho qua 10, cửa sổ trượt cho qua 5
```

`RateLimitService` của dự án chọn cửa sổ cố định và ghi rõ trong chú thích là chấp nhận lọt tối đa khoảng 2 lần. Hợp lý, vì mục đích là che chắn tải.

### Redis chết thì sao

| | Fail-open (cho qua) | Fail-closed (chặn) |
|---|---|---|
| Hợp với | Giới hạn lượt gọi, cache | Kiểm tra quyền, token bị thu hồi |
| Rủi ro | Mất lớp bảo vệ khi Redis chết | Redis chết kéo cả hệ thống theo |

[RateLimitService](../../code/backend/data-api-service/src/main/java/vn/gov/gdsr/speccore/dataapi/service/RateLimitService.java#L99) chọn fail-open và thêm một ý hay: sau lỗi đầu tiên thì **bỏ qua Redis một khoảng thời gian**. Không có bước này, mỗi request phải chờ hết timeout của Redis, API chậm hẳn dù "cho qua".

Tài liệu: [EVAL](https://redis.io/docs/latest/develop/programmability/eval-intro/)

---

## 6. Khoá phân tán

### Từ sai tới đúng

```
SETNX lock 1                       ✗ service chết → khoá sống mãi
SETNX lock 1 ; EXPIRE lock 30      ✗ chết giữa 2 lệnh → như trên
SET lock 1 NX EX 30 … DEL lock     ✗ xoá nhầm khoá của người khác (thí nghiệm R2)
SET lock <uuid> NX EX 30 … Lua: đúng uuid mới DEL     ✓ dùng được
```

Bước thứ ba hỏng như sau:

```
A lấy khoá 100 ms, nhưng làm việc 200 ms
khoá hết hạn → B lấy được khoá
A xong việc, DEL → xoá mất khoá CỦA B
C lấy được khoá → B và C cùng làm một việc
```

[RedisHelper.tryLock](../../code/backend/library/lib-cache/src/main/java/vn/gov/gdsr/speccore/cache/helper/RedisHelper.java#L356) và [unlock](../../code/backend/library/lib-cache/src/main/java/vn/gov/gdsr/speccore/cache/helper/RedisHelper.java#L366) của dự án viết đúng: có `ownerId`, mở khoá bằng Lua, có `refreshLock` để gia hạn. `IdempotencyGuard` trong `lib-integration` dùng nó để chống gọi trùng.

### Khoá Redis vẫn không tuyệt đối an toàn

Kể cả bản đúng ở trên, hai người vẫn có thể cùng giữ khoá khi:

1. **Bên giữ khoá bị khựng** (GC lâu, máy ảo tạm dừng) quá TTL. Nó không biết mình đã mất khoá và vẫn ghi tiếp.
2. **Redis chuyển node chính.** Sao chép là bất đồng bộ: node chính nhận khoá rồi chết trước khi chép sang node phụ; node phụ lên thay và không biết có khoá.

Tài liệu Redis khuyên dùng **fencing token**: mỗi lần cấp khoá kèm một số tăng dần, nơi lưu dữ liệu từ chối số nhỏ hơn số đã thấy.

```sql
UPDATE STOCK SET QTY = :qty, FENCE = :token
 WHERE ID = :id AND FENCE < :token        -- 0 dòng = đã có người mới hơn ghi
```

**Quy tắc chọn:**

| Chạy trùng chỉ tốn công | Chạy trùng là sai dữ liệu |
|---|---|
| Khoá Redis là đủ (nạp cache, gửi nhắc việc) | Dùng ràng buộc của DB: `SELECT … FOR UPDATE`, unique constraint, cột version |

Tài liệu: [Distributed locks](https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/) · [SET](https://redis.io/docs/latest/commands/set/)

---

## 7. Pub/Sub và cache hai tầng

```
┌─ pod 1 ─────────┐      ┌─ pod 2 ─────────┐
│ RAM (Caffeine)  │      │ RAM (Caffeine)  │   tầng 1: rất nhanh, mỗi pod một bản
└───────┬─────────┘      └───────┬─────────┘
        └──────── Redis ─────────┘               tầng 2: dùng chung
                    │
                  Oracle
```

Vấn đề: pod 1 sửa dữ liệu và xoá RAM của mình, pod 2 vẫn giữ bản cũ. Cách của `lib-cache`: pod 1 phát tin qua Pub/Sub, pod 2 nghe và xoá theo ([InMemInvalidationListener](../../code/backend/library/lib-cache/src/main/java/vn/gov/gdsr/speccore/cache/listener/InMemInvalidationListener.java#L58)).

Pub/Sub **không lưu tin** (thí nghiệm R5: không ai nghe thì tin mất). Pod 2 đứt mạng 2 giây đúng lúc đó thì không bao giờ biết phải xoá. Vì vậy cache trong RAM luôn cần **TTL ngắn làm lưới đỡ**, không được chỉ dựa vào Pub/Sub.

Để ý thêm: listener bỏ qua tin do chính node mình phát (`NodeIdHolder.id().equals(m.getOrigin())`).

Tài liệu: [Pub/Sub](https://redis.io/docs/latest/develop/pubsub/)

---

## 8. Mất dữ liệu và sẵn sàng cao

### Ghi xuống đĩa

| | RDB | AOF |
|---|---|---|
| Cách làm | Chụp toàn bộ theo chu kỳ | Ghi lại từng lệnh ghi |
| Mất tối đa | Mọi thứ từ lần chụp trước | Khoảng 1 giây (mặc định `everysec`) |
| Lưu ý | `fork()` có thể làm Redis khựng khi dữ liệu lớn | Có thể chậm hơn RDB, tuỳ chế độ fsync |

Tài liệu: [Persistence](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/)

### Nhiều node

- **Sao chép + Sentinel:** một node chính, vài node phụ, chính chết thì tự đưa phụ lên. Sao chép bất đồng bộ nên **lệnh ghi đã báo thành công vẫn có thể mất** khi chuyển node.
- **Cluster:** chia dữ liệu thành 16.384 slot theo `CRC16(khoá)`. Script đụng nhiều khoá đòi hỏi các khoá **cùng slot**. Muốn ép cùng slot thì dùng hash tag: `{PNK-1}:card` và `{PNK-1}:lock` cùng slot vì chỉ phần trong `{}` được tính.

Tài liệu: [Cluster spec](https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/)

**Kết luận thiết kế:** coi Redis là thứ *có thể mất bất cứ lúc nào*. Dữ liệu gốc nằm ở Oracle; Redis mất sạch thì hệ thống được phép chậm đi, không được phép sai đi.

---

## 9. Phân tích code dự án

### Tình huống 1: sửa `AP_DOMAIN` bằng SQL, màn hình không đổi

[ApDomainServiceImpl.java:283](../../code/backend/common/src/main/java/vn/gov/gdsr/speccore/businesscommon/service/impl/ApDomainServiceImpl.java#L283) cache danh mục theo `type:status`. `@CacheEvict(allEntries = true)` ở [dòng 79](../../code/backend/common/src/main/java/vn/gov/gdsr/speccore/businesscommon/service/impl/ApDomainServiceImpl.java#L79) chỉ chạy khi sửa **qua API**. Script SQL đi thẳng vào Oracle, Redis không hề biết. TTL mặc định của `lib-cache` là 30 phút nếu không đặt riêng.

Bài học: *mọi đường ghi dữ liệu đều phải đi kèm đường xoá cache*, kể cả đường thủ công.

### Tình huống 2: đọc kỹ `DataPermissionCacheHelper`

Mở [file này](../../code/backend/category-service/src/main/java/vn/gov/gdsr/speccore/category/service/impl/DataPermissionCacheHelper.java) và trả lời:

1. Vì sao `scopedEntities` có thêm lớp RAM TTL 10 giây mà rule theo user thì không?
2. Vì sao `invalidateAfterCommit` tăng thế hệ **hai lần** (ngay lập tức và sau commit)?
3. `evictScopedEntities()` chỉ xoá RAM của **pod hiện tại**. Pod khác thấy thay đổi sau tối đa bao lâu?
4. `currentGeneration()` trả `0` khi Redis lỗi. Có tình huống nào khiến đọc phải rule cũ không?

<details><summary>Gợi ý trả lời</summary>

1. Nó được hỏi ở mọi câu SQL nên một vòng mạng mỗi câu là quá đắt. Rule theo user có số lượng khoá lớn hơn nhiều.
2. Tăng ngay để chính request này không dùng dữ liệu cũ; tăng sau commit để vô hiệu bản mà người khác vừa cache từ dữ liệu chưa commit. Thiếu lần sau mới là lỗi.
3. Khoảng 10 giây do lớp RAM. Nếu dính kẽ hở 4.2 (người đọc chậm ghi lại bản cũ vào Redis) thì cộng thêm tối đa 60 giây TTL của Redis.
4. Có, trên lý thuyết. Redis chập chờn: đọc số thế hệ lỗi (ra 0) nhưng lần ghi ngay sau đó thành công, rule nằm ở khoá thế hệ 0 suốt 1 giờ. Lần chập chờn kế tiếp trong giờ đó lại đọc đúng khoá 0. Xác suất thấp. Cách đóng: đọc thế hệ lỗi thì bỏ qua cache, đọc thẳng DB. *Suy luận từ code, chưa tái hiện.*

</details>

### Tình huống 3: danh sách chặn token

`AccessTokenBlacklistServiceImpl` ghi `blacklist:jwt:<jti>` với TTL bằng thời gian còn lại của token. Token hết hạn thì khoá cũng tự mất, danh sách không phình ra.

Hai điều cần biết:

- **Phạm vi:** chú thích ở [SsoJwtDecoderConfig.java:78](../../code/backend/common/src/main/java/vn/gov/gdsr/speccore/businesscommon/config/SsoJwtDecoderConfig.java#L78) nói rõ chốt này chỉ nằm trên luồng SSO, **chưa chặn ở mọi API nghiệp vụ**.
- **Redis chết:** `isBlacklisted` gọi thẳng `redisHelper.get` và không bắt lỗi, nên theo code là nghiêng về fail-closed: request lỗi chứ không lọt.

---

## 10. Sổ tay sự cố

| Triệu chứng | Nghi ngờ | Cách kiểm tra |
|---|---|---|
| Sửa DB, màn hình vẫn cũ | Cache chưa xoá | `TTL <khoá>`; xoá đúng khoá đó rồi tải lại |
| Lúc cũ lúc mới, F5 vài lần thì đổi | Cache RAM lệch giữa các pod | Gọi thẳng từng pod so kết quả |
| Mọi API cùng chậm vài giây | Lệnh chậm chặn Redis | `SLOWLOG GET 10` |
| Lỗi `OOM command not allowed` | Đầy RAM + `noeviction` | `INFO memory`, `CONFIG GET maxmemory-policy` |
| RAM tăng mãi | Khoá không có TTL | `INFO keyspace`: so `keys` với `expires` |
| DB tăng tải theo chu kỳ đều | Hết hạn hàng loạt | So chu kỳ với TTL |

Lệnh chỉ đọc và nhẹ: `INFO`, `SLOWLOG GET`, `TTL`, `TYPE`, `SCAN`. Tránh trên hệ thống thật: `KEYS`, `MONITOR` (rất nặng), `FLUSHDB`, `FLUSHALL`.

---

## 11. Câu hỏi tự kiểm tra

1. Redis chạy lệnh trên một luồng mà sao vẫn phục vụ được rất nhiều request mỗi giây?
2. `SET k v` lên khoá đang có TTL thì TTL còn không?
3. Vì sao cache-aside không ghi đè cache khi sửa dữ liệu?
4. Tăng TTL từ 1 phút lên 1 giờ thì được gì, mất gì?
5. Job đối soát tồn kho chạy 3 pod, chạy trùng là lệch sổ. Dùng khoá Redis được không?
6. Thiết kế cache cho API "tồn kho theo kho và mặt hàng", dữ liệu đổi mỗi khi ghi thẻ kho. Khoá là gì, TTL bao nhiêu, xoá khi nào?

<details><summary>Đáp án</summary>

1. Dữ liệu ở RAM nên mỗi lệnh rất ngắn. Phần lớn thời gian là chờ mạng, mà một luồng dùng cơ chế sự kiện chờ được rất nhiều kết nối cùng lúc.
2. Mất. Phải kèm lại `EX` hoặc dùng `KEEPTTL`.
3. Hai lần ghi đua nhau có thể để lại giá trị cũ trong cache. Xoá thì an toàn hơn.
4. Được: tỉ lệ trúng cao hơn, DB nhẹ hơn. Mất: sót một đường xoá cache thì dữ liệu sai kéo dài tới 1 giờ.
5. Không nên chỉ dựa vào nó. Dùng khoá DB hoặc ShedLock trên DB, cộng ràng buộc để chạy trùng không làm lệch (mỗi kỳ đối soát một bản ghi duy nhất).
6. Một phương án: khoá `stock:<thế hệ của kho>:<kho>:<mặt hàng>`, TTL 30–60 giây làm lưới đỡ, tăng thế hệ của kho trong `afterCommit` khi ghi thẻ kho. Màn hình cần số chính xác để ra quyết định xuất hàng thì đọc thẳng DB.

</details>

## Thực hành

- [ ] Chạy `.\gradlew.bat test --tests "*RedisExperimentsTest"`, đọc từng thí nghiệm R1–R5 và tự giải thích kết quả.
- [ ] R1: bỏ bước "đọc lại cache sau khi lấy khoá", chạy lại nhiều lần. Số lần đọc DB có còn luôn là 1 không?
- [ ] Thêm fail-open và thời gian nghỉ cho [RateLimiter](lab/src/main/java/lab/RateLimiter.java), viết test bằng cách tắt Redis giả lập giữa chừng.
- [ ] Đổi `CardService` sang khoá theo thế hệ, giữ nguyên các test cũ.
- [ ] Tìm trong dự án một chỗ `@CacheEvict` nằm trên hàm có giao dịch. Cache bị xoá trước hay sau commit? Chứng minh bằng log.
