# Bài 2: Kafka (tuần 3–5)

Kafka là sổ ghi sự kiện: bên gửi ghi thêm vào cuối, mỗi nhóm nhận tự nhớ mình đọc tới đâu. Đọc xong bản tin vẫn còn, tới khi hết hạn lưu.

## Tuần 3: Topic, partition, key, group

### Khái niệm

| Khái niệm | Hiểu ngắn gọn |
|---|---|
| Topic | Tên luồng sự kiện |
| Partition | Topic chia thành nhiều phần; **chỉ giữ thứ tự trong từng partition** |
| Key | Cùng key thì cùng partition (khi số partition không đổi) |
| Offset | Số thứ tự của bản tin trong partition |
| Consumer group | Các consumer chia nhau partition; mỗi partition chỉ 1 consumer trong group đọc |
| Lag | Số bản tin group chưa xử lý |

Tài liệu: [Giới thiệu Kafka](https://kafka.apache.org/intro) · [Kafka documentation](https://kafka.apache.org/documentation/) · [Spring Kafka](https://docs.spring.io/spring-kafka/reference/)

### Code mẫu

Gửi, [VoucherCancelledPublisher.java](lab/src/main/java/lab/VoucherCancelledPublisher.java):

```java
kafka.send(topic, event.voucherId(), json.writeValueAsString(event));   // key = mã phiếu
```

Nhận, [VoucherCancelledListener.java](lab/src/main/java/lab/VoucherCancelledListener.java):

```java
@KafkaListener(topics = "${lab.topic}")
public void onMessage(ConsumerRecord<String, String> message) { ... }
```

### Trong dự án

- Gửi: [DocCancelledPublisher.java:77](../../code/backend/config-engine-service/src/main/java/vn/gov/gdsr/speccore/configengine/service/approval/DocCancelledPublisher.java#L77), key là `DOC_HEADER:<id>`.
- Nhận: [DocCancelledKafkaListener.java:38](../../code/backend/inventory-service/src/main/java/vn/gov/gdsr/speccore/inventory/listener/DocCancelledKafkaListener.java#L38).
- Cấu hình: [backend.yml:252](../../code/backend/inventory-service/src/main/resources/backend.yml#L252), khối `docevent`. Dòng 268 `auto-startup`: chạy local mặc định không nhận bản tin, để không giành partition của DEV.

### Thực hành

1. Huỷ `PNK-1` hai lần rồi huỷ `PNK-2` … `PNK-6`. Ghi lại `partition` và `offset` trả về.
2. Xem log listener: tên luồng `ntainer#0-0/1/2` ứng với partition nào?
3. Sửa `concurrency: 3` thành `4` trong [application.yml](lab/src/main/resources/application.yml), chạy lại. Có luồng nào không bao giờ có việc không?

### Câu hỏi

1. Topic 3 partition, group có 4 consumer thì sao?
2. Hai service cùng cần nhận mọi sự kiện huỷ phiếu thì đặt group thế nào?
3. Vì sao tăng số partition của topic đang chạy lại nguy hiểm?

<details><summary>Đáp án</summary>

1. Một consumer ngồi không, vì mỗi partition chỉ giao cho 1 consumer trong group.
2. Mỗi service một `group-id` riêng. Cùng group thì hai bên chia nhau, mỗi bên chỉ thấy một phần.
3. Cách chia key → partition đổi theo số partition. Sự kiện mới của một phiếu có thể sang partition khác với sự kiện cũ, mất thứ tự.

</details>

## Tuần 4: Lỗi, thử lại, nhận trùng

### Khái niệm

| Khái niệm | Hiểu ngắn gọn | Tài liệu |
|---|---|---|
| `acks=all` | Chờ các bản sao đang đồng bộ xác nhận mới coi là gửi xong | [Producer configs](https://kafka.apache.org/documentation/) |
| Idempotent producer | Producer tự gửi lại thì Kafka không ghi trùng | [Producer configs](https://kafka.apache.org/documentation/) |
| At-least-once | Bản tin được giao **ít nhất** một lần, nên có thể trùng | [Kafka documentation](https://kafka.apache.org/documentation/) |
| DLT / DLQ | Topic chứa bản tin xử lý mãi không được | [Xử lý lỗi Spring Kafka](https://docs.spring.io/spring-kafka/reference/kafka/annotation-error-handling.html) |

Idempotent producer **không** chống trùng ở phía nhận. Xử lý xong mà chết trước khi commit offset thì bản tin được giao lại.

### Code mẫu

[KafkaConfig.java](lab/src/main/java/lab/KafkaConfig.java):

```java
new DefaultErrorHandler(new DeadLetterPublishingRecoverer(kafka), new FixedBackOff(500L, 2L));
```

Chống trùng: `CardService.cancel` chỉ đổi trạng thái khi thẻ chưa huỷ, nên chạy lại bao nhiêu lần cũng ra cùng kết quả.

### Trong dự án

- [BinCardServiceImpl.java:231](../../code/backend/inventory-service/src/main/java/vn/gov/gdsr/speccore/inventory/service/impl/BinCardServiceImpl.java#L231): chỉ lấy thẻ còn hiệu lực (`LIVE_STATUSES`), thẻ đã huỷ thì bỏ qua. Đây là cách chống trùng.
- [AuditEventKafkaListener.java:84](../../code/backend/library/lib-audit/src/main/java/vn/gov/gdsr/speccore/audit/listener/AuditEventKafkaListener.java#L84) và [AuditDeadLetterPublisher.java](../../code/backend/library/lib-audit/src/main/java/vn/gov/gdsr/speccore/audit/listener/AuditDeadLetterPublisher.java): tự bắt lỗi rồi đẩy sang DLQ.

### Thực hành

1. Huỷ `PNK-1` hai lần, xem log lần 2: "bỏ qua, thẻ đã huỷ từ trước".
2. Huỷ `LOI-1`: log hiện 3 dòng `nhận key=LOI-1` cùng offset (1 lần đầu + 2 lần thử lại), sau đó bản tin sang `-dlt`. Đọc test `failuresGoToDeadLetter`.
3. Huỷ `LOI-1` rồi huỷ ngay các mã khác. Mã nào cùng partition với `LOI-1` phải chờ, vì sao?
4. Viết thêm listener đọc topic `-dlt` và ghi log lý do lỗi lấy từ header.

### Câu hỏi

1. JSON hỏng có nên thử lại không?
2. `DocCancelledKafkaListener` không có DLQ riêng. DB của `inventory-service` chết 5 phút thì sự kiện huỷ phiếu đi đâu?

<details><summary>Đáp án</summary>

1. Không, thử lại vẫn hỏng và làm nghẽn partition. Lab chuyển thẳng sang DLT; dự án ghi log rồi bỏ qua.
2. Suy luận từ code, chưa kiểm chứng khi chạy: không thấy cấu hình error handler riêng trong `lib-messaging`, nên áp dụng mặc định của Spring Kafka là lỗi 10 lần thì ghi log ERROR rồi bỏ qua. Sự kiện coi như mất, thẻ kho không tự huỷ.

</details>

## Tuần 5: Outbox

### Vấn đề

Xem [DocCancelledPublisher.java:57](../../code/backend/config-engine-service/src/main/java/vn/gov/gdsr/speccore/configengine/service/approval/DocCancelledPublisher.java#L57). Sự kiện gửi **sau khi commit**, nằm trong hàng đợi RAM, lỗi thì chỉ ghi log. Chú thích đầu lớp cũng ghi rõ là không có bộ quét bù.

```
commit huỷ phiếu ──► [service chết / Kafka lỗi ở đây] ──► gửi Kafka
                      phiếu đã huỷ, thẻ kho không biết
```

### Outbox

Ghi sự kiện vào một bảng **trong cùng giao dịch** với nghiệp vụ, rồi một job đọc bảng đó để gửi. Tài liệu: [Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html).

```sql
-- Ví dụ để học, không phải bảng của dự án
CREATE TABLE OUTBOX_EVENT (
  ID          NUMBER PRIMARY KEY,
  TOPIC       VARCHAR2(200)  NOT NULL,
  EVENT_KEY   VARCHAR2(200)  NOT NULL,
  PAYLOAD     CLOB           NOT NULL,
  CREATED_AT  TIMESTAMP      NOT NULL,
  SENT_AT     TIMESTAMP
);
```

```java
@Transactional
public void cancel(Long id) {
    docRepo.markCancelled(id);
    outboxRepo.save(event);          // cùng commit hoặc cùng rollback
}

@Scheduled(fixedDelay = 1000)        // nhiều pod thì phải khoá để chỉ 1 pod chạy
public void relay() {
    for (OutboxEvent e : outboxRepo.findUnsentOrderById(100)) {
        kafka.send(e.topic(), e.key(), e.payload()).join();
        outboxRepo.markSent(e.id());
    }
}
```

### Thực hành

1. Vẽ thiết kế outbox cho luồng huỷ chứng từ: bảng, job, khoá khi nhiều pod, dọn dữ liệu cũ.
2. Liệt kê các điểm có thể chết giữa chừng, mỗi điểm thì hậu quả là gì.

### Câu hỏi

1. Outbox có loại bỏ được bản tin trùng không?
2. Vì sao không gửi Kafka ngay bên trong giao dịch DB?

<details><summary>Đáp án</summary>

1. Không. Gửi xong mà chết trước `markSent` thì lần sau gửi lại, nên bên nhận vẫn phải idempotent.
2. Gửi xong mà giao dịch rollback thì bên nhận huỷ thẻ của một phiếu chưa hề huỷ. Ngoài ra Kafka chậm sẽ giữ giao dịch DB lâu.

</details>
