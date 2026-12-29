# Bài 3: Docker (tuần 6)

> Chưa chạy thử các lệnh trong bài vì máy chưa cài Docker.

## Khái niệm

| Khái niệm | Hiểu ngắn gọn | Tài liệu |
|---|---|---|
| Image / container | Khuôn đóng gói / bản đang chạy của khuôn đó | [Get started](https://docs.docker.com/get-started/) |
| Layer, cache | Mỗi lệnh Dockerfile tạo một lớp; lớp không đổi thì dùng lại | [Build cache](https://docs.docker.com/build/cache/) |
| Dockerfile | Công thức tạo image | [Dockerfile reference](https://docs.docker.com/reference/dockerfile/) |
| Compose | Khai báo nhiều container trong một file | [Compose](https://docs.docker.com/compose/) |
| Network | Container cùng mạng gọi nhau bằng **tên service** | [Compose](https://docs.docker.com/compose/) |

## Code mẫu

- [Dockerfile](lab/Dockerfile): chạy bằng user thường, heap tính theo % RAM container.
- [docker-compose.yml](lab/docker-compose.yml): app, Redis, Kafka.

Chỗ dễ vấp nhất là Kafka có 2 địa chỉ:

```yaml
KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://kafka:19092,PLAINTEXT_HOST://localhost:9092
#                           container khác gọi       máy của mình gọi
```

## Trong dự án

- [category-service/Dockerfile](../../code/backend/category-service/Dockerfile): `HEALTHCHECK` ở dòng 31, `USER appuser` ở dòng 34, heap cố định `-Xmx2g`.
- [category-service/docker-compose.yml](../../code/backend/category-service/docker-compose.yml): `env_file` giữ bí mật ngoài repo, `cap_drop: ALL` bỏ quyền thừa, mạng chung `dtnn-net`.

## Thực hành

```powershell
.\gradlew.bat bootJar
docker compose up -d --build
docker compose ps
docker compose logs -f app
docker compose exec redis redis-cli KEYS "*"      # KEYS chỉ dùng ở lab, không dùng trên hệ thống thật
docker compose exec kafka /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group lab.card-cancel-consumer
docker compose down
```

1. Huỷ vài phiếu rồi xem cột `LAG`. Dừng app (`docker compose stop app`), dùng `kafka-console-producer.sh` gửi thêm vài dòng, xem `LAG` tăng.
2. `docker compose stop redis` rồi gọi `GET /cards/PNK-1`. Lỗi gì, mất bao lâu mới trả về?
3. Tách Dockerfile thành nhiều lớp (thư viện riêng, code riêng) rồi so thời gian build lại.

## Câu hỏi

1. App trong container gọi Redis bằng `localhost:6379` thì sao?
2. Vì sao `docker compose up -d` báo thành công mà ứng dụng vẫn có thể đã chết?
3. Container giới hạn 2 GB RAM, đặt `-Xmx2g` thì có rủi ro gì?

<details><summary>Đáp án</summary>

1. Không kết nối được: `localhost` là chính container đó. Phải gọi `redis:6379`.
2. Lệnh chỉ chờ container khởi động, không chờ ứng dụng sẵn sàng. Cần healthcheck; CI của dự án cũng ghi chú đúng điều này.
3. JVM còn dùng RAM ngoài heap (metaspace, thread, direct buffer). Tổng vượt 2 GB thì container bị hệ điều hành giết.

</details>
