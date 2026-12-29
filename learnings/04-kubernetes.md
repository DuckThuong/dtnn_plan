# Bài 4: Kubernetes (tuần 7–8)

> Chưa chạy thử các lệnh và manifest trong bài vì máy chưa cài Docker; mới kiểm tra cú pháp YAML.

Mình khai báo trạng thái muốn có, K8s tự giữ cho đúng: pod chết thì tạo lại, bản mới thì thay dần.

## Tuần 7: Deploy

### Khái niệm

| Khái niệm | Hiểu ngắn gọn | Tương ứng ở compose | Tài liệu |
|---|---|---|---|
| Pod | Đơn vị chạy nhỏ nhất, chứa container | container | [Kubernetes basics](https://kubernetes.io/docs/tutorials/kubernetes-basics/) |
| Deployment | Giữ đủ số pod, thay bản dần dần | `restart`, `image` | [Deployment](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) |
| Service | Tên và địa chỉ cố định đứng trước các pod | tên service | [Service](https://kubernetes.io/docs/concepts/services-networking/service/) |
| ConfigMap / Secret | Cấu hình / bí mật tách khỏi image | `environment`, `env_file` | [ConfigMap](https://kubernetes.io/docs/concepts/configuration/configmap/) · [Secret](https://kubernetes.io/docs/concepts/configuration/secret/) |
| Probe | K8s hỏi thăm pod còn sống, đã sẵn sàng chưa | `healthcheck` | [Probes](https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/) |

Có [trang tiếng Việt](https://kubernetes.io/vi/docs/home/), nhưng nên đối chiếu bản tiếng Anh.

### Code mẫu

[lab.yaml](lab/k8s/lab.yaml), phần quan trọng nhất:

```yaml
livenessProbe:      # hỏng => khởi động lại container
  httpGet: { path: /actuator/health/liveness, port: 8080 }
readinessProbe:     # hỏng => ngừng nhận request, không khởi động lại
  httpGet: { path: /actuator/health/readiness, port: 8080 }
```

### Trong dự án

- Repo không có manifest K8s. Ghi chú trong [api-gateway/docker-compose.yml](../../code/backend/api-gateway/docker-compose.yml) cho biết SIT/PRD chạy K8s; manifest nằm ở đâu thì cần hỏi đội hạ tầng.
- [config-engine application.yml:121](../../code/backend/config-engine-service/src/main/resources/application.yml#L121): readiness kiểm thêm `docExecutionConfig`, thiếu cấu hình trong DB thì pod không nhận request.
- [category backend-sit.yml:46](../../code/backend/category-service/src/main/resources/backend-sit.yml#L46): SIT chưa có RabbitMQ nên phải tắt kiểm tra RabbitMQ, không thì readiness hỏng.

### Thực hành

Cài `kind` theo [Quick start](https://kind.sigs.k8s.io/docs/user/quick-start/), rồi:

```powershell
.\gradlew.bat bootJar
docker build -t lab:1.0 .
kind create cluster
kind load docker-image lab:1.0
kubectl apply -f k8s/lab.yaml
kubectl -n lab get pods -w
kubectl -n lab port-forward service/lab 8080:80
```

1. Xoá một pod `lab` bằng `kubectl -n lab delete pod <tên>`, xem K8s tạo lại.
2. Huỷ phiếu rồi xem log cả 2 pod. Pod nào nhận bản tin? Vì sao không phải cả hai?
3. Tăng lên 4 pod: `kubectl -n lab scale deployment/lab --replicas=4`. Mỗi pod có 3 luồng nghe, topic có 3 partition, vậy bao nhiêu luồng có việc?

### Câu hỏi

1. Đưa kiểm tra DB vào liveness thì chuyện gì xảy ra khi DB chết 2 phút?
2. Vì sao manifest Kafka của lab cần `enableServiceLinks: false`?

<details><summary>Đáp án</summary>

1. Mọi pod bị khởi động lại liên tục dù bản thân chúng không hỏng, DB sống lại thì còn phải chờ khởi động. Phụ thuộc bên ngoài chỉ nên đặt ở readiness.
2. Service tên `kafka` khiến K8s bơm biến `KAFKA_PORT`, `KAFKA_SERVICE_HOST`… vào pod. Image Kafka hiểu mọi biến `KAFKA_*` là cấu hình nên có thể lỗi khi khởi động.

</details>

## Tuần 8: Vận hành và gỡ lỗi

### Khái niệm

| Khái niệm | Hiểu ngắn gọn | Tài liệu |
|---|---|---|
| Rolling update | Bật pod mới, sẵn sàng rồi mới tắt pod cũ | [Deployment](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) |
| `requests` / `limits` | Phần giữ chỗ / mức trần | [Kubernetes basics](https://kubernetes.io/docs/tutorials/kubernetes-basics/) |
| HPA | Tự tăng giảm số pod theo tải | [HPA](https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/) |
| Gỡ lỗi pod | `describe` → `logs --previous` → `events` | [Debug pods](https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/) |

```powershell
kubectl -n lab describe pod <tên>          # đọc phần Events ở cuối trước
kubectl -n lab logs <tên> --previous       # log của lần chạy đã chết
kubectl -n lab get events --sort-by=.lastTimestamp
kubectl -n lab rollout status deployment/lab
kubectl -n lab rollout undo deployment/lab
```

### Thực hành: 3 lỗi cố ý

Mỗi lần sửa một chỗ trong `lab.yaml`, `kubectl apply`, rồi tìm nguyên nhân **chỉ bằng lệnh ở trên**.

| Sửa | Thường gặp |
|---|---|
| `image: lab:9.9` | `ErrImagePull` / `ImagePullBackOff` |
| `limits.memory: 128Mi` (hạ cả `requests`) | `OOMKilled`, `CrashLoopBackOff` |
| readiness trỏ sang `/khong-co` | Pod chạy nhưng `READY 0/1`, bản cũ vẫn phục vụ |

### Bài tổng kết

Viết manifest cho `category-service` từ `docker-compose.yml` của nó, chỉ viết, không deploy. Cần có: ConfigMap, Secret cho `MASTER_PASSWORD` (để giá trị giả), 3 probe, RAM hợp với `-Xmx2g`, chạy bằng user thường.

### Câu hỏi

1. `-Xmx2g` thì `limits.memory` để bao nhiêu là hợp lý?
2. Service có `@Scheduled` chạy 3 pod thì job chạy mấy lần?

<details><summary>Đáp án</summary>

1. Phải lớn hơn 2 GB. `category-service` khai thêm metaspace tối đa 512 MB, code cache 128 MB, direct memory 128 MB, chưa kể thread. Khởi điểm khoảng 3 GB rồi đo thực tế để chỉnh.
2. 3 lần, mỗi pod một lần, trừ khi có khoá chung như ShedLock hoặc dùng JobRunr.

</details>
