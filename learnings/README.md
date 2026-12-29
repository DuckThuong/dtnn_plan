# Lộ trình học Redis, Kafka, Docker, Kubernetes

8 tuần, khoảng 5–6 giờ mỗi tuần. Mỗi bài gồm: cơ chế bên trong, thí nghiệm có số đo, phân tích code dự án, sổ tay sự cố, câu hỏi kèm đáp án.

| Tuần | Bài | Nội dung | Kết quả cuối tuần |
|---|---|---|---|
| 1 | [Redis](01-redis.md) mục 1–4 | Một luồng, hết hạn, đầy RAM, sáu vấn đề của cache | Giải thích được thí nghiệm R1, R3 |
| 2 | [Redis](01-redis.md) mục 5–11 | Lua, khoá phân tán, Pub/Sub, mất dữ liệu | Trả lời được 4 câu về `DataPermissionCacheHelper` |
| 3 | [Kafka](02-kafka.md) mục 1–6 | Producer, sao chép, partition, vòng lặp poll, rebalance | Giải thích được K3, K5, K6 |
| 4 | [Kafka](02-kafka.md) mục 7–9, 11 | Trùng và mất, xử lý lỗi, transaction, code dự án | Chỉ ra các điểm hỏng của luồng huỷ chứng từ |
| 5 | [Kafka](02-kafka.md) mục 10, 12, 13 | Outbox, sự cố | Bản đề xuất outbox 1 trang |
| 6 | [Docker](03-docker.md) | Lớp, tín hiệu tắt, RAM Java, bảo mật | Dockerfile nháp cải thiện cho `category-service` |
| 7 | [Kubernetes](04-kubernetes.md) mục 1–5 | Vòng lặp điều khiển, probe, tài nguyên, cấu hình | Lab chạy trên `kind`, tự lần ra 4 lỗi |
| 8 | [Kubernetes](04-kubernetes.md) mục 6–11 | Lên bản mới, co giãn, nhiều pod | Manifest nháp cho `inventory-service` |

## Cách học mỗi mục

1. Đọc phần lý thuyết.
2. **Đoán kết quả** thí nghiệm trước, rồi mới chạy. Đoán sai là chỗ cần đọc lại.
3. Mở code dự án theo link, tìm đúng chỗ đang áp dụng.
4. Trả lời câu hỏi cuối bài mà không nhìn đáp án.

## Chạy lab

Cần JDK 21. Redis và Kafka giả lập chạy ngay trong test, chưa cần Docker.

```powershell
cd lab
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21.0.12.1"

.\gradlew.bat test                                   # 23 test, khoảng 40 giây
.\gradlew.bat test --tests "*RedisExperimentsTest"   # chỉ một nhóm; kết quả ở các dòng bắt đầu bằng >>
.\gradlew.bat bootTestRun                            # chạy app thật ở cổng 8080
```

Khi app đang chạy:

```powershell
curl.exe http://localhost:8080/cards/PNK-1
curl.exe -X POST http://localhost:8080/vouchers/PNK-1/cancel
curl.exe -X POST http://localhost:8080/vouchers/LOI-1/cancel    # cố ý lỗi: xem thử lại và DLT trong log
```

## Danh sách thí nghiệm

| Mã | File | Câu hỏi | Kết quả đo |
|---|---|---|---|
| R1 | [RedisExperimentsTest](lab/src/test/java/lab/experiments/RedisExperimentsTest.java) | 50 request cùng lúc khi cache trống? | 50 lần đọc DB; có khoá thì 1 |
| R2 | như trên | `DEL` thẳng khoá phân tán? | 2 người cùng giữ khoá |
| R3 | như trên | Người đọc chậm ghi đè cache? | Cache giữ `ACTIVE` khi DB là `CANCELLED` |
| R4 | như trên | Cửa sổ cố định hay trượt? | Quanh biên: 10 lượt so với 5 |
| R5 | như trên | Pub/Sub khi không ai nghe? | Tin mất |
| K1 | [KafkaDeliveryTest](lab/src/test/java/lab/experiments/KafkaDeliveryTest.java) | Chết trước commit? | Giao lại |
| K2 | như trên | Commit trước, xử lý sau? | Mất bản tin |
| K3 | như trên | Xử lý lâu hơn `max.poll.interval.ms`? | Bị loại, người khác làm lại |
| K4 | như trên | Lỗi mặc định của Spring? | Giao 10 lần rồi bỏ |
| K5 | [KafkaPartitionTest](lab/src/test/java/lab/experiments/KafkaPartitionTest.java) | Tăng 3 lên 4 partition? | 76% key đổi chỗ |
| K6 | như trên | 4 consumer, 3 partition? | 1 consumer ngồi không |
| K7 | như trên | Transaction đã huỷ có bị đọc không? | Có, nếu để mặc định |
| O1–O4 | [OutboxTest](lab/src/test/java/lab/experiments/OutboxTest.java) | Gửi sau commit so với outbox? | Outbox gửi bù được, nhưng vẫn có thể trùng |

## Lab tương ứng với dự án

| Trong lab | Trong dự án |
|---|---|
| [VoucherCancelledPublisher](lab/src/main/java/lab/VoucherCancelledPublisher.java) | [DocCancelledPublisher](../../code/backend/config-engine-service/src/main/java/vn/gov/gdsr/speccore/configengine/service/approval/DocCancelledPublisher.java) |
| [VoucherCancelledListener](lab/src/main/java/lab/VoucherCancelledListener.java) | [DocCancelledKafkaListener](../../code/backend/inventory-service/src/main/java/vn/gov/gdsr/speccore/inventory/listener/DocCancelledKafkaListener.java) |
| [CardService](lab/src/main/java/lab/CardService.java) | [ApDomainServiceImpl](../../code/backend/common/src/main/java/vn/gov/gdsr/speccore/businesscommon/service/impl/ApDomainServiceImpl.java), [DataPermissionCacheHelper](../../code/backend/category-service/src/main/java/vn/gov/gdsr/speccore/category/service/impl/DataPermissionCacheHelper.java) |
| [RateLimiter](lab/src/main/java/lab/RateLimiter.java) | [RateLimitService](../../code/backend/data-api-service/src/main/java/vn/gov/gdsr/speccore/dataapi/service/RateLimitService.java) |
| [Dockerfile](lab/Dockerfile) | [category-service/Dockerfile](../../code/backend/category-service/Dockerfile) |
| [k8s/lab.yaml](lab/k8s/lab.yaml) | Repo backend không có manifest |

## Mức độ tin cậy của tài liệu

- **Đã chạy thật:** mọi số đo trong bảng thí nghiệm, tham số mặc định của Kafka client, dung lượng lớp jar, heap mặc định của JVM, kết quả probe khi Redis hoặc Kafka tắt.
- **Theo tài liệu chính thức:** hành vi Redis, Kafka, Docker, K8s; link nằm ngay trong từng mục.
- **Chưa chạy:** Dockerfile, docker-compose và manifest K8s, vì máy chưa cài Docker và `kind`.
- **Suy luận từ code dự án:** những chỗ ghi "suy luận" hoặc "chưa đo". Kiểm chứng trước khi đem đi đề xuất.
- Redis trong test là bản giả lập (`jedis-mock`), không dùng để kết luận về tốc độ hay eviction.

## Lưu ý

- Chỉ luyện trên lab. Không thử lệnh ghi, xoá, `--reset-offsets` trên Redis, Kafka của DEV, SIT, UAT.
- Link tới code dự án ghi theo số dòng tại ngày 29/12/2026, code đổi thì dòng có thể lệch.
- `CLAUDE.md` và `README.md` của backend còn ghi Java 17 và Spring Boot 3.5; thực tế là Java 21 và Spring Boot 4.0.9.
