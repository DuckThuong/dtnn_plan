# Bài 2: Kafka (tuần 3–5)

**Học xong bài này làm được:** lần theo một bản tin từ lúc gửi tới lúc xử lý xong; chỉ ra chỗ nào mất, chỗ nào trùng; chọn đúng tham số; thiết kế outbox; đọc được sự cố lag và rebalance.

Tuần 3: mục 1–6. Tuần 4: mục 7–9, 11. Tuần 5: mục 10, 12, 13.

Số mặc định trong bài đọc trực tiếp từ thư viện `kafka-clients 4.1.2`, bản có trong Gradle cache của dự án.

---

## 1. Mô hình: cuốn sổ

Kafka không phải hàng đợi "lấy ra là mất". Mỗi partition là một **cuốn sổ chỉ ghi thêm vào cuối**.

```
partition 0:  [0][1][2][3][4][5][6][7] ← producer ghi vào đây
                       ▲        ▲
           group kho: offset 3  group audit: offset 6
```

- Đọc không xoá bản tin. Bản tin mất khi quá hạn lưu (`retention`, dự án đặt 7 ngày).
- Mỗi group tự nhớ mình đọc tới đâu. Group mới có thể đọc lại từ đầu.
- Offset đã commit lưu ở topic nội bộ `__consumer_offsets`.

| | Kafka | RabbitMQ (queue thường) |
|---|---|---|
| Hình dung | Cuốn sổ, nhiều bên cùng đọc | Hộp thư, lấy ra là hết |
| Đọc lại quá khứ | Được | Không |
| Thứ tự | Trong từng partition | Trong queue, khó giữ khi nhiều consumer |
| Chia việc | Theo partition | Từng bản tin một |
| Hợp với | Sự kiện nhiều bên cùng nghe | Hàng đợi việc, định tuyến linh hoạt |

Dự án từng nhận thông báo qua RabbitMQ và chuyển sang Kafka ngày 13/10/2026 (ghi trong `backend.yml`).

**Vì sao nhanh?** Chỉ ghi nối đuôi nên đĩa làm việc tuần tự; tận dụng bộ đệm trang của hệ điều hành; gom nhiều bản tin thành một lô.

Tài liệu: [Introduction](https://kafka.apache.org/intro) · [Documentation](https://kafka.apache.org/documentation/)

---

## 2. Producer: hành trình một lần gửi

```
send() ─► serialize ─► chọn partition ─► bộ đệm (32 MB) ─► gom lô ─► luồng nền gửi ─► broker
  │                                          │ đầy thì send() BỊ CHẶN        │
  └── trả Future                                                   lỗi tạm thời thì tự gửi lại
```

`send()` là bất đồng bộ, nhưng **vẫn có thể chặn** khi chưa lấy được thông tin topic hoặc bộ đệm đầy, tối đa `max.block.ms`.

| Tham số | Mặc định | Ý nghĩa |
|---|---|---|
| `acks` | `all` | Chờ ai xác nhận |
| `enable.idempotence` | `true` | Gửi lại không ghi trùng |
| `retries` | 2147483647 | Số lần gửi lại |
| `delivery.timeout.ms` | 120000 | Tổng thời gian tối đa, tính cả gửi lại |
| `max.block.ms` | 60000 | `send()` chặn tối đa |
| `linger.ms` | 5 | Đợi thêm để gom lô |
| `batch.size` | 16384 | Cỡ lô (byte) |
| `max.in.flight.requests.per.connection` | 5 | Số request chưa có phản hồi |
| `max.request.size` | 1048576 | Trần cỡ một request, 1 MB |

### Idempotent producer giải quyết đúng một việc

```
producer gửi bản tin số 7 ─► broker ghi xong ─► phản hồi bị rớt mạng
producer tưởng lỗi, gửi lại số 7 ─► broker thấy số 7 đã có → bỏ qua
```

Nó **không** chống trùng khi ứng dụng tự gọi `send()` hai lần, hoặc service khởi động lại rồi gửi lại. Nó cũng không liên quan tới việc consumer xử lý trùng.

### Ba cách gọi `send`

```java
kafka.send(topic, key, value);                       // 1. Gửi rồi quên: lỗi không ai biết
kafka.send(topic, key, value).get(10, SECONDS);      // 2. Chờ kết quả: biết chắc nhưng chậm
kafka.send(topic, key, value).whenComplete((r, ex) -> {   // 3. Xử lý khi có kết quả
    if (ex != null) log.error("Gửi {} lỗi", key, ex);
});
```

---

## 3. Sao chép: khi nào bản tin thật sự an toàn

Mỗi partition có một **leader** nhận ghi và các **follower** chép theo. **ISR** là nhóm bản sao đang theo kịp leader.

`acks=all` nghĩa là chờ **mọi bản sao trong ISR**, không phải mọi bản sao được cấp. Đây là chỗ hay hiểu sai:

```
replication.factor = 3, một lúc nào đó 2 follower tụt lại → ISR = {leader}
acks=all → chỉ cần leader xác nhận → leader hỏng đĩa → MẤT dù đã báo thành công
```

Muốn an toàn phải kết hợp đủ ba thứ:

| Cấu hình | Giá trị hay dùng | Tác dụng |
|---|---|---|
| `replication.factor` | 3 | Có bản sao để thay |
| `min.insync.replicas` | 2 | ISR còn 1 thì **từ chối ghi** thay vì ghi liều |
| `acks` | `all` | Chờ ISR |

Với bộ này, chết 1 broker vẫn ghi được; chết 2 thì ngừng ghi, đổi lại không ghi bản tin vào chỗ chỉ còn một bản sao.

`unclean.leader.election.enable` mặc định tắt: thà ngừng phục vụ còn hơn đưa một bản sao thiếu dữ liệu lên làm leader.

> **Kiểm tra với dự án:** các file `backend.yml` không khai `replication-factor` hay `min-insync-replicas`, nên giá trị theo mặc định của cụm Kafka. Cần hỏi đội hạ tầng hoặc xem bằng `kafka-topics.sh --describe`.

Tài liệu: [Design: replication](https://kafka.apache.org/documentation/#replication)

---

## 4. Partition, key và thứ tự

```
partition = murmur2(key) % số_partition
```

- Cùng key → cùng partition → **giữ thứ tự**.
- Không có key → rải theo lô, không đảm bảo thứ tự.
- Khác key → không có gì đảm bảo ai trước ai sau.

**Chọn key = chọn đơn vị cần giữ thứ tự.** Dự án đang chọn:

| Topic | Key | Nghĩa là |
|---|---|---|
| Huỷ chứng từ | `DOC_HEADER:<id>` | Sự kiện của một chứng từ đúng thứ tự |
| Audit | `tableName#rowid` | Lịch sử một dòng dữ liệu đúng thứ tự |
| HTTP log | `requestId` | Các lượt gọi của một request nằm cùng chỗ |

Key lệch (một mã chiếm 80% bản tin) sẽ làm một partition quá tải còn các partition khác rảnh.

### Tăng số partition làm vỡ thứ tự (thí nghiệm K5)

```
>> 1510/2000 key (76%) sang partition khác
```

Tăng từ 3 lên 4 thì khoảng 3/4 số key đổi chỗ. Bản tin cũ của `PNK-1` nằm ở partition 1, bản tin mới sang partition 3, hai consumer khác nhau xử lý, không biết ai xong trước. Chú thích trong `backend.yml` cũng cảnh báo: *"tăng sau sẽ phá thứ tự dữ liệu cũ"*.

**Nên chọn dư từ đầu.** Công thức thô:

```
số partition ≥ (bản tin/giây lúc cao điểm) × (giây xử lý 1 bản tin)
Ví dụ: 50/giây × 0,2 giây = 10 → chọn 12
```

### Consumer nhiều hơn partition là vô ích (thí nghiệm K6)

```
>> số partition mỗi consumer giữ: [0, 1, 1, 1]
```

Số consumer tính trên **toàn group**: 2 pod × `concurrency: 3` = 6 luồng, topic 3 partition thì 3 luồng ngồi không.

---

## 5. Consumer: vòng lặp poll

Bên dưới `@KafkaListener` là vòng lặp này:

```java
while (running) {
    records = consumer.poll(timeout);      // lấy tối đa max.poll.records bản tin
    for (r : records) xuLy(r);             // code của mình
    consumer.commitSync();                 // ghi nhớ đã đọc tới đâu
}
```

Consumer "còn sống" được xét theo **hai đồng hồ khác nhau**:

| Đồng hồ | Mặc định | Đo cái gì | Hết giờ nghĩa là |
|---|---|---|---|
| `session.timeout.ms` | 45 giây | Nhịp tim, luồng nền gửi mỗi 3 giây | Tiến trình chết hoặc mất mạng |
| `max.poll.interval.ms` | 5 phút | Khoảng cách giữa 2 lần `poll()` | Code của mình xử lý quá lâu |

Bẫy: luồng nền vẫn gửi nhịp tim đều trong khi code đang treo. Tiến trình "sống" nhưng quá `max.poll.interval.ms` thì vẫn bị loại.

### Tính cho đúng

```
max.poll.records × thời gian xử lý 1 bản tin (lúc CHẬM nhất) < max.poll.interval.ms
Mặc định: 500 bản tin, 5 phút → mỗi bản tin chỉ được 0,6 giây
```

`notify-service` là ví dụ thật ([backend.yml:214](../../code/backend/notify-service/src/main/resources/backend.yml#L214)): một bản tin có thể gửi mail đồng bộ cho khoảng 500 người, nên đặt `max-poll-records: 5` và `max-poll-interval-ms: 1800000` (30 phút).

### Chuyện gì xảy ra khi quá giờ (thí nghiệm K3)

```
>> consumer A xử lý 4 giây trong khi max.poll.interval.ms = 2 giây
>> consumer B chờ 3.2 giây rồi nhận CÙNG bản tin đó
>> consumer A commit => CommitFailedException
```

A vẫn làm xong việc, B làm lại lần nữa. Tệ hơn: nếu bản tin **luôn** xử lý lâu, B cũng bị loại, rồi tới C. Bản tin đó chạy đi chạy lại mãi, partition không tiến lên được.

> **Số đo đáng nhớ.** Khi để `session.timeout.ms` mặc định (45 giây), B phải chờ **khoảng 41 giây** mới nhận được partition. Log của A có dòng "sending LeaveGroup", nhưng broker vẫn coi A là thành viên cho tới khi hết session timeout. Chưa xác định được vì sao yêu cầu rời group không có tác dụng ngay. Bài học: khi một consumer treo, partition có thể **ngừng xử lý tới gần một phút**.

### Commit lúc nào

| Chế độ | Hành vi |
|---|---|
| `enable.auto.commit=true` | Commit định kỳ 5 giây một lần khi `poll()`; nguy hiểm nếu đẩy việc sang luồng khác, vì commit trước khi làm xong |
| Spring `BATCH` | Commit sau khi xử lý hết lô vừa poll |
| Spring `RECORD` | Commit sau từng bản tin; ít trùng hơn, nhiều lượt commit hơn |

Consumer huỷ chứng từ, QLVB và notify của dự án dùng `RECORD`.

---

## 6. Rebalance

Khi có consumer vào, ra hoặc chết, group chia lại partition. Xảy ra **mỗi lần deploy**.

| Kiểu | Hành vi |
|---|---|
| Eager (`RangeAssignor`) | Mọi consumer **buông hết** partition rồi chia lại: cả group dừng |
| Cooperative (`CooperativeStickyAssignor`) | Chỉ chuyển partition cần chuyển, còn lại chạy tiếp |
| Giao thức mới (KIP-848) | Broker tự tính, bật bằng `group.protocol=consumer`; mặc định của 4.1.2 vẫn là `classic` |

Mặc định `partition.assignment.strategy` là `[Range, CooperativeSticky]`; log thí nghiệm cho thấy group chọn `protocol='range'`.

**Giảm đau khi deploy:**

- Tắt service êm (`server.shutdown: graceful`, đủ thời gian trước khi bị giết) để consumer kịp rời group.
- `group.instance.id` cố định cho mỗi pod: khởi động lại nhanh hơn session timeout thì không chia lại.
- Không để consumer chạy nhầm trên máy dev. Dự án có `BACKGROUND_WORKERS_ENABLED` vì **từng có 2 máy LAN giành partition của DEV** (ghi trong `backend.yml` của notify).

---

## 7. Trùng và mất

Tất cả nằm ở thứ tự giữa **xử lý** và **commit**:

```
xử lý → commit      chết ở giữa → làm LẠI   = at-least-once   (thí nghiệm K1)
commit → xử lý      chết ở giữa → MẤT       = at-most-once    (thí nghiệm K2)
```

Chỉ đổi thứ tự thì không thể vừa không trùng vừa không mất, vì "xử lý" (ghi Oracle) và "commit" (ghi Kafka) nằm ở **hai hệ thống khác nhau**. Lựa chọn chuẩn: at-least-once + xử lý idempotent.

### Bốn cách làm idempotent

**1. Tự nhiên theo trạng thái.** Dự án dùng cách này cho thẻ kho ở [BinCardServiceImpl.java:231](../../code/backend/inventory-service/src/main/java/vn/gov/gdsr/speccore/inventory/service/impl/BinCardServiceImpl.java#L231): chỉ lấy thẻ có trạng thái trong `LIVE_STATUSES`, thẻ đã huỷ thì không thấy nên không làm gì.

**2. Bảng đã xử lý.** Dùng khi thao tác không tự idempotent, ví dụ cộng tồn kho:

```sql
INSERT INTO PROCESSED_EVENT (EVENT_ID) VALUES (:id);   -- trùng khoá = đã làm rồi, bỏ qua
UPDATE STOCK SET QTY = QTY + :delta WHERE ID = :sku;
COMMIT;                                                 -- CÙNG một giao dịch
```

**3. Khoá nghiệp vụ duy nhất.** Unique constraint `(VOUCHER_ID, LINE_NO)` trên sổ kho; chèn lần hai thì lỗi trùng.

**4. Version.** Bỏ qua bản tin có version nhỏ hơn hoặc bằng version đang lưu. Cách này xử lý được cả trường hợp **sai thứ tự**.

> **Cách sai hay gặp:** đánh dấu "đã xử lý" vào Redis bằng `SET NX` **trước** khi xử lý. Chết giữa chừng thì lần giao lại thấy đã đánh dấu và bỏ qua: at-least-once đã biến thành mất dữ liệu.

---

## 8. Xử lý lỗi

### Mặc định của Spring Kafka (thí nghiệm K4)

```
>> bản tin HONG được giao 10 lần rồi bị bỏ; bản tin TOT phải chờ tới lúc đó
```

Hai điều cần thấy:

1. Mười lần đó **liên tiếp, không nghỉ**. DB chết vài giây là đủ hết cả 10 lần.
2. Hết lượt thì chỉ ghi log ERROR rồi **đi tiếp**. Bản tin coi như mất.

### Phân loại lỗi trước, chọn cách sau

| Loại lỗi | Ví dụ | Xử lý |
|---|---|---|
| Hỏng vĩnh viễn | JSON sai, thiếu trường | Sang DLT ngay, không thử lại |
| Tạm thời, ngắn | Timeout, deadlock | Thử lại có giãn cách |
| Tạm thời, dài | DB hoặc hệ thống ngoài chết | Giãn cách dài, hoặc tạm dừng consumer |
| Sai nghiệp vụ | Phiếu không tồn tại | DLT + cảnh báo, cần người xem |

```java
var backoff = new ExponentialBackOff(1_000, 2);   // 1s, 2s, 4s, …
backoff.setMaxElapsedTime(60_000);
var handler = new DefaultErrorHandler(new DeadLetterPublishingRecoverer(kafka), backoff);
handler.addNotRetryableExceptions(JacksonException.class);
```

**Thử lại tại chỗ chặn cả partition**, đổi lại giữ được thứ tự. Khoảng nghỉ phải nhỏ hơn nhiều so với `max.poll.interval.ms`. Cần thử lại hàng giờ mà không chặn bản tin khác thì dùng retry topic (`@RetryableTopic`), chấp nhận **mất thứ tự**.

### DLT không phải thùng rác

DLT chỉ có ích khi có đủ: cảnh báo khi có bản tin mới, bản tin gốc kèm lý do, công cụ phát lại, và người chịu trách nhiệm xem. [AuditDeadLetterPublisher](../../code/backend/library/lib-audit/src/main/java/vn/gov/gdsr/speccore/audit/listener/AuditDeadLetterPublisher.java) giữ nguyên bản gốc và ghi lý do vào header.

Để ý một chi tiết trong [AuditEventKafkaListener](../../code/backend/library/lib-audit/src/main/java/vn/gov/gdsr/speccore/audit/listener/AuditEventKafkaListener.java#L84): mọi lỗi được bắt và đẩy sang DLQ, **trừ** `DeadLetterUnavailableException` thì ném ra. Nếu chính DLQ cũng chết mà nuốt lỗi thì bản tin mất không dấu vết.

Tài liệu: [Handling exceptions](https://docs.spring.io/spring-kafka/reference/kafka/annotation-error-handling.html)

---

## 9. Transaction và exactly-once

Transaction của Kafka cho phép ghi nhiều topic **và** commit offset cùng thành công hoặc cùng huỷ. Hợp với luồng đọc Kafka → biến đổi → ghi Kafka.

Thí nghiệm K7:

```
>> read_uncommitted (mặc định) thấy [HUY-BO, THAT], read_committed thấy [THAT]
```

Bản tin của transaction đã huỷ **vẫn nằm trong log**. Consumer phải đặt `isolation.level=read_committed` mới không thấy, mà mặc định là `read_uncommitted`.

**Giới hạn quan trọng nhất:** transaction Kafka không bao gồm Oracle, email hay API ngoài. "Exactly-once" của Kafka **không** giúp gì cho luồng huỷ phiếu → huỷ thẻ kho. Ở đó vẫn phải idempotent.

---

## 10. Outbox

### Vấn đề ghi hai nơi

Cần ghi Oracle **và** gửi Kafka. Thứ tự nào cũng có lỗ hổng:

| Cách | Hỏng khi |
|---|---|
| Gửi Kafka rồi commit DB | DB rollback → bên nhận huỷ thẻ của phiếu chưa huỷ |
| Commit DB rồi gửi Kafka | Chết ở giữa → phiếu huỷ, thẻ kho không biết (thí nghiệm O1) |

```
>> phiếu = CANCELLED, Kafka nhận [], không có gì để gửi bù
```

### Lời giải: chỉ ghi một nơi

Ghi sự kiện vào một bảng **trong cùng giao dịch** với nghiệp vụ. Một job đọc bảng đó và gửi.

```
┌─ một giao dịch Oracle ───────┐
│ UPDATE DOC_HEADER …          │      relay (job)
│ INSERT OUTBOX_EVENT …        │ ───► đọc dòng chưa gửi ─► Kafka ─► đánh dấu đã gửi
└──────────────────────────────┘
```

| Thí nghiệm | Chứng minh |
|---|---|
| O2 | Kafka chết: sự kiện nằm lại trong bảng, lần sau gửi bù |
| O3 | Nghiệp vụ rollback: sự kiện cũng biến mất |
| O4 | Gửi xong chết trước khi đánh dấu: **gửi 2 lần** → bên nhận vẫn phải idempotent |

Code đầy đủ: [OutboxTest.java](lab/src/test/java/lab/experiments/OutboxTest.java).

### Những điểm phải nghĩ khi làm thật

1. **Nhiều pod cùng chạy relay.** Cách dễ: khoá để chỉ một pod chạy (ShedLock; `jobrunr-service` đã có [cấu hình](../../code/backend/jobrunr-service/src/main/java/vn/gov/gdsr/speccore/jobrunr/config/ShedlockConfig.java)). Cách nhanh hơn là `FOR UPDATE SKIP LOCKED`, nhưng nhiều pod gửi song song thì phải tự giữ thứ tự theo key.
2. **Thứ tự ID không phải thứ tự commit.** Giao dịch 1 lấy ID 100, giao dịch 2 lấy ID 101 và commit trước. Relay thấy 101 trước 100. Vì vậy lọc theo `SENT_AT IS NULL`, **đừng** nhớ "ID lớn nhất đã gửi", nếu không dòng 100 bị bỏ sót vĩnh viễn.
3. **Một sự kiện hỏng chặn cả hàng.** Cần số lần thử và trạng thái lỗi riêng.
4. **Bảng phình ra.** Xoá hoặc chia partition theo ngày cho dòng đã gửi.
5. **Độ trễ** bằng chu kỳ quét. Có thể thử gửi ngay sau commit, relay chỉ gửi bù phần sót.

Hướng khác là CDC (đọc redo log của DB, ví dụ Debezium): không cần job quét nhưng thêm một hệ thống phải vận hành.

Tài liệu: [Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html)

---

## 11. Phân tích code dự án

### Luồng huỷ chứng từ: từng điểm có thể hỏng

```
config-engine-service                                   inventory-service
① commit huỷ phiếu
② afterCommit → hàng đợi RAM (1000 chỗ)
③ luồng nền gửi Kafka ────────► ④ Kafka ────────► ⑤ listener ─► ⑥ huỷ thẻ kho ─► ⑦ commit offset
```

| Hỏng ở | Hậu quả | Hiện đã xử lý? |
|---|---|---|
| Giữa ① và ③ (service chết, deploy) | Mất sự kiện, vì hàng đợi nằm trong RAM | Chưa; chú thích ghi rõ "không có bộ quét bù" |
| ② hàng đợi đầy | Bỏ sự kiện, ghi WARN | Chấp nhận có chủ ý |
| ③ Kafka chết | Ghi WARN rồi thôi | Chưa |
| ⑤ JSON hỏng | Ghi WARN, bỏ qua | Có: thử lại cũng vô ích |
| ⑥ Oracle chết | Thử lại 10 lần liền rồi bỏ | Chưa: `lib-messaging` không đặt error handler nên theo mặc định như K4 |
| Giữa ⑥ và ⑦ | Giao lại | Có: chỉ lấy thẻ trong `LIVE_STATUSES` |

Bảng này suy ra từ đọc code và thí nghiệm trong lab, chưa tái hiện trên hệ thống thật.

Mở [DocCancelledPublisher](../../code/backend/config-engine-service/src/main/java/vn/gov/gdsr/speccore/configengine/service/approval/DocCancelledPublisher.java#L57) và để ý hai quyết định tốt: gửi trong `afterCommit` (rollback thì không gửi), và gửi ở **luồng riêng** vì `KafkaProducer.send` chặn khi Kafka không trả lời, trước đây làm nút Huỷ bị treo theo.

### Các mặc định riêng của `lib-messaging`

`MessagingProperties.java` đặt khác Kafka gốc ở vài chỗ:

| Tham số | Kafka gốc | `lib-messaging` | Hệ quả |
|---|---|---|---|
| [`retries`](../../code/backend/library/lib-messaging/src/main/java/vn/gov/gdsr/speccore/messaging/config/properties/MessagingProperties.java#L251) | 2147483647 | **3** | Hết 3 lần là báo lỗi dù `delivery.timeout.ms` còn dài. Broker đổi leader lâu hơn vài nhịp thử lại thì có thể mất bản tin (suy luận, chưa đo) |
| [`max.block.ms`](../../code/backend/library/lib-messaging/src/main/java/vn/gov/gdsr/speccore/messaging/config/properties/MessagingProperties.java#L304) | 60 giây | 5 giây | Tốt: không treo luồng gọi quá lâu |
| [`group-id`](../../code/backend/library/lib-messaging/src/main/java/vn/gov/gdsr/speccore/messaging/config/properties/MessagingProperties.java#L342) | không có | `fis-default` | **Bẫy:** quên khai thì nhiều consumer rơi chung một group |
| [`enable-auto-commit`](../../code/backend/library/lib-messaging/src/main/java/vn/gov/gdsr/speccore/messaging/config/properties/MessagingProperties.java#L420) | `true` | `true` | Phải tự tắt, như consumer huỷ chứng từ đang làm |

### Checklist thêm một consumer mới

- [ ] `group-id` khai tường minh, đúng quy ước `dtqg.<domain>.<purpose>`
- [ ] `enable-auto-commit: false`, `ack-mode: RECORD`
- [ ] `auto-startup: ${BACKGROUND_WORKERS_ENABLED:false}`
- [ ] Xử lý idempotent, có test gọi 2 lần
- [ ] Đã quyết định rõ: lỗi thì thử lại bao lâu, hết lượt thì đi đâu
- [ ] `max.poll.records × thời gian xử lý` nhỏ hơn `max.poll.interval.ms`
- [ ] Key đúng đơn vị cần giữ thứ tự

---

## 12. Sổ tay sự cố

| Triệu chứng | Nghi ngờ | Kiểm tra |
|---|---|---|
| Lag tăng đều ở mọi partition | Xử lý chậm hơn tốc độ gửi | Thời gian xử lý một bản tin; DB chậm? |
| Lag tăng ở **một** partition | Bản tin hỏng đang thử lại, hoặc key lệch | Log của consumer giữ partition đó |
| Lag có mà không ai xử lý | `auto-startup=false`, sai group, service chết | Cột CONSUMER-ID trống |
| Rebalance liên tục | Xử lý quá `max.poll.interval.ms` | Tìm "consumer poll timeout has expired" |
| `CommitFailedException` | Như trên | Giảm `max.poll.records` hoặc tăng interval |
| Máy mình không nhận được bản tin | Máy khác cùng group đang giữ partition | Cột HOST |
| Xử lý trùng sau deploy | Bình thường với at-least-once | Kiểm tra idempotent |

```bash
# Chỉ đọc: xem lag và ai đang giữ partition
kafka-consumer-groups.sh --bootstrap-server <host> --describe --group <group>
# Xem ISR và số bản sao
kafka-topics.sh --bootstrap-server <host> --describe --topic <topic>
```

Lệnh `--reset-offsets` khiến consumer đọc lại hoặc bỏ qua hàng loạt bản tin: chỉ dùng khi đã thống nhất với nhóm và group đang dừng.

---

## 13. Câu hỏi tự kiểm tra

1. `acks=all`, 3 bản sao mà vẫn mất bản tin đã xác nhận. Kể một kịch bản.
2. Consumer gửi nhịp tim đều nhưng vẫn bị loại khỏi group. Vì sao?
3. Topic 6 partition, 3 pod, `concurrency: 3`. Bao nhiêu luồng rảnh?
4. Bản tin "tạo phiếu" và "huỷ phiếu" tới sai thứ tự được không? Làm sao tránh?
5. Bật idempotent producer rồi có cần consumer idempotent không?
6. Consumer gọi API ngoài mất 30 giây mỗi bản tin, 100 bản tin/phút. Thiết kế thế nào?
7. Vì sao relay của outbox không được nhớ "ID lớn nhất đã gửi"?

<details><summary>Đáp án</summary>

1. Hai follower tụt khỏi ISR, chỉ còn leader; leader xác nhận rồi hỏng đĩa. `min.insync.replicas=2` sẽ từ chối ghi thay vì để chuyện này xảy ra.
2. Nhịp tim do luồng nền gửi. Code xử lý quá `max.poll.interval.ms` thì vẫn bị loại.
3. 9 luồng, 6 partition → 3 luồng rảnh.
4. Được, nếu khác key, hoặc vừa tăng số partition, hoặc bản tin đầu lỗi và đi qua retry topic. Tránh: cùng key, không đổi số partition, consumer kiểm tra version.
5. Có. Idempotent producer chỉ chống trùng do gửi lại trong mạng; consumer chết trước commit vẫn nhận lại.
6. Cần 100/60 × 30 = 50 luồng song song, tức ít nhất 50 partition, tốn kém. Hợp lý hơn: consumer chỉ ghi việc vào bảng rồi commit, một nhóm worker (JobRunr) xử lý song song có thử lại; hoặc gom lô nếu API ngoài hỗ trợ.
7. ID cấp lúc chèn, còn dòng nhìn thấy được là lúc commit. ID nhỏ commit sau sẽ bị bỏ sót.

</details>

## Thực hành

- [ ] Chạy `.\gradlew.bat test --tests "*KafkaDeliveryTest" --tests "*KafkaPartitionTest"`. Viết lại bằng lời mình vì sao mỗi kết quả như vậy.
- [ ] Chạy app, huỷ `LOI-1`: log hiện 3 dòng `nhận key=LOI-1` cùng offset (1 lần đầu + 2 lần thử lại), sau đó sang `-dlt`. Huỷ ngay một mã cùng partition, xem nó phải chờ.
- [ ] K3: bỏ `session.timeout.ms` và `heartbeat.interval.ms`, tăng thời gian chờ của test lên 60 giây, đo lại xem có ra khoảng 41 giây không.
- [ ] K4: thay bằng `ExponentialBackOff` + DLT. Bản tin `TOT` phải chờ bao lâu?
- [ ] Đổi `cancel` trong lab thành thao tác **cộng tồn kho** (không tự idempotent), viết test chứng minh bị cộng đôi, rồi sửa bằng bảng đã xử lý.
- [ ] Tuần 5: viết đề xuất 1 trang "Outbox cho huỷ chứng từ": bảng, relay, khoá, dọn dữ liệu, theo dõi, cách chuyển đổi không mất sự kiện.
