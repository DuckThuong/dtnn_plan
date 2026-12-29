# Plan học Redis, Kafka, Docker, Kubernetes

8 tuần, khoảng 5 giờ/tuần (ước lượng, chỉnh theo thực tế). Mỗi bài có đủ 3 phần học song song: **tài liệu chính thức**, **code thật trong dự án**, **code mẫu chạy được** ở [`lab/`](lab).

## Lịch học

| Tuần | Bài | Nội dung | Cần Docker | Xong khi |
|---|---|---|---|---|
| 1 | [Redis](01-redis.md) | Kiểu dữ liệu, TTL, cache-aside, dữ liệu cũ | Không | Giải thích được vì sao sửa DB mà màn hình vẫn hiện dữ liệu cũ |
| 2 | [Redis](01-redis.md) | Lua, giới hạn lượt gọi, Pub/Sub, Redis chết | Không | Tự viết được cửa sổ trượt |
| 3 | [Kafka](02-kafka.md) | Topic, partition, key, offset, group | Không | Đoán đúng bản tin vào luồng nào, vì sao |
| 4 | [Kafka](02-kafka.md) | Thử lại, DLT, nhận trùng | Không | Chỉ ra được chỗ mất / trùng bản tin trong dự án |
| 5 | [Kafka](02-kafka.md) | Outbox | Không | Vẽ được thiết kế outbox cho huỷ chứng từ |
| 6 | [Docker](03-docker.md) | Image, layer, network, compose | Có | Chạy được lab bằng compose |
| 7 | [Kubernetes](04-kubernetes.md) | Pod, Deployment, Service, ConfigMap, probe | Có | Deploy được lab lên cụm local |
| 8 | [Kubernetes](04-kubernetes.md) | Rolling update, tài nguyên, gỡ lỗi | Có | Tự tìm được nguyên nhân 3 lỗi cố ý |

## Mỗi tuần học thế nào

1. Đọc mục "Khái niệm", mở tài liệu gốc khi cần sâu hơn (1 giờ).
2. Chạy lab, làm phần "Thực hành" (2 giờ).
3. Mở code dự án ở mục "Trong dự án", so với lab (1 giờ).
4. Tự trả lời câu hỏi cuối bài rồi mới mở đáp án (1 giờ).

## Chạy lab

Cần JDK 21, không cần Docker. Kafka nhúng và Redis giả lập tự bật, dữ liệu mất khi tắt.

```powershell
cd "C:\Users\thuongtd6\Desktop\FPT\DTNN\plan and other\learnings\lab"
.\gradlew.bat bootTestRun        # bật ứng dụng ở http://localhost:8080, Ctrl+C để tắt
.\gradlew.bat test               # 7 test, mỗi test là một khái niệm
```

Mở cửa sổ PowerShell thứ hai để gọi API:

```powershell
Invoke-RestMethod http://localhost:8080/cards/PNK-1                          # xem thẻ kho
Invoke-RestMethod -Method Post http://localhost:8080/vouchers/PNK-1/cancel   # huỷ phiếu
```

Lab mô phỏng luồng thật: `config-engine-service` huỷ phiếu → Kafka → `inventory-service` huỷ thẻ kho.

```
POST /vouchers/{id}/cancel → Publisher → Kafka (3 partition) → Listener → huỷ thẻ + xoá cache Redis
                                                                  └─ lỗi: thử lại 2 lần → topic -dlt
GET /cards/{id} → RateLimiter (Redis) → cache Redis → "DB"
```

| Lab | Dự án |
|---|---|
| [VoucherCancelledPublisher](lab/src/main/java/lab/VoucherCancelledPublisher.java) | [DocCancelledPublisher](../../code/backend/config-engine-service/src/main/java/vn/gov/gdsr/speccore/configengine/service/approval/DocCancelledPublisher.java) |
| [VoucherCancelledListener](lab/src/main/java/lab/VoucherCancelledListener.java) | [DocCancelledKafkaListener](../../code/backend/inventory-service/src/main/java/vn/gov/gdsr/speccore/inventory/listener/DocCancelledKafkaListener.java) |
| [CardService](lab/src/main/java/lab/CardService.java) | [ApDomainServiceImpl](../../code/backend/common/src/main/java/vn/gov/gdsr/speccore/businesscommon/service/impl/ApDomainServiceImpl.java) |
| [RateLimiter](lab/src/main/java/lab/RateLimiter.java) | [RateLimitService](../../code/backend/data-api-service/src/main/java/vn/gov/gdsr/speccore/dataapi/service/RateLimitService.java) |

Khác dự án: lab dùng Jackson 3 (mặc định của Spring Boot 4), dự án giữ Jackson 2; lab để "DB" trong Redis cho gọn, dự án dùng Oracle.

## Lưu ý

- Chỉ luyện trên lab local. Redis và Kafka của DEV/SIT đang dùng chung, đừng thử lệnh ở đó.
- Phần Docker và Kubernetes **chưa chạy thử** vì máy chưa cài Docker; mới kiểm tra cú pháp YAML. Máy công ty nên hỏi IT trước khi cài.

## Tiến độ

- [ ] Tuần 1: Redis cơ bản
- [ ] Tuần 2: Redis nâng cao
- [ ] Tuần 3: Kafka cơ bản
- [ ] Tuần 4: Kafka xử lý lỗi
- [ ] Tuần 5: Outbox
- [ ] Xin cài Docker (làm trước tuần 6)
- [ ] Tuần 6: Docker
- [ ] Tuần 7: Kubernetes cơ bản
- [ ] Tuần 8: Kubernetes vận hành
