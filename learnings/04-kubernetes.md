# Bài 4: Kubernetes (tuần 7–8)

**Học xong bài này làm được:** giải thích chuyện gì xảy ra sau `kubectl apply`; viết manifest chạy được cho service Spring Boot; đặt probe không tự gây sự cố; lên bản mới không đứt request; lần ra lỗi một pod không lên.

Tuần 7: mục 1–5. Tuần 8: mục 6–11.

> Máy hiện chưa cài `kubectl` và `kind`, nên manifest trong `lab/k8s/` **mới kiểm cú pháp YAML, chưa chạy trên cụm**. Repo backend không có manifest K8s; chú thích trong [api-gateway/docker-compose.yml](../../code/backend/api-gateway/docker-compose.yml#L21) nói SIT/PRD chạy K8s. Cấu hình K8s thật của dự án phải hỏi đội hạ tầng.

---

## 1. Ý tưởng cốt lõi: vòng lặp điều khiển

Với Docker, ta ra lệnh: "chạy container này". Với K8s, ta **khai trạng thái mong muốn**: "phải có 3 pod bản 1.2". Các bộ điều khiển lặp mãi một việc:

```
so sánh: mong muốn 3 pod, thực tế 2 pod  →  tạo thêm 1  →  so sánh lại …
```

Hiểu được điều này là hiểu nhiều hành vi "lạ":

- Xoá một pod thì pod mới mọc lên ngay. Muốn tắt thật phải sửa `replicas`.
- `kubectl apply` báo thành công **không** có nghĩa là app đã chạy, chỉ là đã ghi nhận mong muốn. Phải xem `kubectl rollout status`.
- Sửa tay trên cụm sẽ bị ghi đè ở lần `apply` sau. File YAML trong git mới là bản gốc.

### Chuyện gì xảy ra sau `kubectl apply`

```
kubectl ─► API server ─► etcd (lưu lại)
                │
                ├─► Deployment controller: tạo ReplicaSet
                ├─► ReplicaSet controller: tạo Pod (chưa có node)
                ├─► Scheduler: chọn node còn đủ requests
                ├─► kubelet trên node: kéo image, chạy container, chạy probe
                └─► pod Ready → vào danh sách nhận request của Service
```

Pod kẹt ở bước nào thì tìm lỗi ở bước đó: `Pending` là chưa có node, `ImagePullBackOff` là kéo image, `CrashLoopBackOff` là app tự chết.

Tài liệu: [Kubernetes Basics](https://kubernetes.io/docs/tutorials/kubernetes-basics/) · [Bản tiếng Việt](https://kubernetes.io/vi/docs/home/)

---

## 2. Các đối tượng cần nhớ

| Đối tượng | Là gì | Hay nhầm |
|---|---|---|
| Pod | Một hoặc vài container chung mạng, đơn vị nhỏ nhất | Pod chết là bỏ, pod mới có IP khác |
| Deployment | Giữ đủ số pod, lên bản mới, quay lại bản cũ | Không dùng cho DB |
| StatefulSet | Pod có tên cố định và đĩa riêng | Dùng cho Kafka, Redis, DB |
| Service | Một tên và IP ổn định trước nhóm pod | Chọn pod theo **label**, sai label thì không có pod nào |
| Ingress | Đường HTTP từ ngoài vào | Cần cài ingress controller |
| ConfigMap / Secret | Cấu hình / bí mật | Xem mục 5 |
| Job / CronJob | Chạy một lần / theo lịch | Có thể chạy trùng, việc phải idempotent |

Service tìm pod qua label:

```yaml
kind: Service            kind: Deployment
spec:                    spec.template:
  selector:                metadata:
    app: lab   ◄────────►    labels: { app: lab }
```

Gọi Service mà bị từ chối, việc đầu tiên là `kubectl get endpointslices`. Danh sách trống nghĩa là sai label hoặc pod chưa Ready.

Tài liệu: [Deployment](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) · [Service](https://kubernetes.io/docs/concepts/services-networking/service/)

---

## 3. Probe: phần dễ gây sự cố nhất

| Probe | Câu hỏi | Hỏng thì |
|---|---|---|
| `startupProbe` | Khởi động xong chưa? | Quá hạn thì khởi động lại; trong lúc chờ, 2 probe kia chưa chạy |
| `livenessProbe` | Có bị treo tới mức phải khởi động lại không? | **Giết container** |
| `readinessProbe` | Nhận request được chưa? | Ngừng gửi request, không giết |

### Sai lầm kinh điển: liveness kiểm tra Redis, DB

```
Redis chết 1 phút
 → liveness của MỌI pod hỏng → K8s giết MỌI pod
 → mọi pod khởi động lại cùng lúc, dồn kết nối vào DB
 → Redis đã sống lại từ lâu mà hệ thống vẫn sập
```

Khởi động lại app **không** làm Redis sống lại. Liveness chỉ nên hỏi "chính tiến trình này còn ổn không".

Số đo trên app của lab khi **Redis tắt**:

| Đường dẫn | Kết quả |
|---|---|
| `/actuator/health/liveness` | 200 UP |
| `/actuator/health/readiness` | 200 UP |
| `/actuator/health` | **503 DOWN** |

Trỏ `livenessProbe` vào `/actuator/health` là gài đúng quả bom ở trên. Spring Boot tách sẵn hai nhóm liveness và readiness, hãy dùng chúng.

### Khi phụ thuộc chết, app khởi động chậm hẳn

Cũng trên app của lab, đo khi **Kafka tắt**:

| Cấu hình | Thời gian khởi động |
|---|---|
| Mặc định, app tự tạo topic lúc khởi động | **47,4 giây** |
| `spring.kafka.admin.auto-create=false` | 7,4 giây |

Thời gian khởi động không cố định. `startupProbe` phải đặt theo lúc **xấu nhất**, nếu không pod sẽ bị giết ngay trong lúc đang chờ Kafka, rồi lặp mãi.

```
failureThreshold × periodSeconds > thời gian khởi động xấu nhất
Lab: 30 × 5 = 150 giây
notify-service đo được 158,7 giây (chú thích trong .gitlab-ci.yml) → 150 giây KHÔNG đủ, nên đặt 300
```

### Readiness nên kiểm tra gì

Kiểm tra phụ thuộc trong readiness cũng phải cân nhắc: Redis chết thì **mọi** pod cùng "chưa sẵn sàng", người dùng nhận lỗi toàn bộ, kể cả chức năng không cần Redis. Chỉ đưa vào thứ mà thiếu nó app **hoàn toàn vô dụng**.

`config-engine-service` là ví dụ có chủ ý ([application.yml:126](../../code/backend/config-engine-service/src/main/resources/application.yml#L126)): readiness gồm `docExecutionConfig`. Thiếu dữ liệu cấu hình thì bản mới không nhận request, lỗi lộ ra **lúc deploy** chứ không phải lúc người dùng bấm.

Lưu ý thêm: `timeoutSeconds` mặc định chỉ 1 giây. GC dừng lâu hơn thế là probe hỏng.

Tài liệu: [Cấu hình probe](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/) · [Actuator](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html)

---

## 4. Tài nguyên

```yaml
resources:
  requests: { cpu: 250m, memory: 384Mi }   # để xếp chỗ: node phải còn đủ
  limits:   { memory: 768Mi }              # trần khi chạy
```

| | Vượt giới hạn thì |
|---|---|
| CPU | Bị **hãm lại**: app chậm, không chết |
| RAM | Bị **giết** (OOMKilled) |

- **`requests` là lời hứa, không phải mức dùng thật.** Khai quá cao: node trống mà pod vẫn `Pending`. Khai quá thấp: pod chen chúc, tranh nhau CPU.
- **Giới hạn CPU với Java:** lúc khởi động JVM cần nhiều CPU để biên dịch. Hãm CPU làm khởi động lâu hơn, kéo theo probe hỏng. Nhiều nơi chỉ đặt `requests` cho CPU và đặt cả hai cho RAM.
- **RAM:** tính theo bài 3, mục 4. `config-engine-service` cần khoảng 3,8 GB dù heap là 3 GB.

### Ai bị đuổi trước khi node hết RAM

| Hạng | Điều kiện | Thứ tự bị đuổi |
|---|---|---|
| BestEffort | Không khai gì | Đầu tiên |
| Burstable | Có khai, `requests` khác `limits` | Tiếp theo, ai dùng vượt `requests` nhiều thì trước |
| Guaranteed | Mọi container có `requests` = `limits` cho cả CPU và RAM | Sau cùng |

Tài liệu: [Resources](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/) · [QoS](https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/)

---

## 5. Cấu hình và bí mật

Sửa ConfigMap thì app thấy lúc nào?

| Cách đưa vào | Khi nào đổi |
|---|---|
| Biến môi trường | **Không bao giờ**, phải khởi động lại pod: `kubectl rollout restart deployment/lab` |
| Gắn thành file | Tự cập nhật sau một lúc, app phải tự đọc lại |
| Gắn file bằng `subPath` | Không tự cập nhật |

**Secret không phải mã hoá.** Nó chỉ là base64, ai có quyền đọc Secret là đọc được; mặc định lưu trong etcd cũng không mã hoá. Vì vậy phải giới hạn quyền đọc, bật mã hoá etcd, và **không commit file Secret vào git**.

**Bẫy tên Service.** Service tên `kafka` khiến K8s tự bơm biến `KAFKA_PORT=tcp://…` vào các pod cùng namespace. Image Kafka lại hiểu mọi biến `KAFKA_*` là cấu hình. [lab.yaml](lab/k8s/lab.yaml) tắt bằng `enableServiceLinks: false`.

Tài liệu: [ConfigMap](https://kubernetes.io/docs/concepts/configuration/configmap/) · [Secret](https://kubernetes.io/docs/concepts/configuration/secret/)

---

## 6. Lên bản mới không đứt request

### Lúc thêm pod mới

```yaml
strategy:
  rollingUpdate: { maxUnavailable: 0, maxSurge: 1 }
```

Thêm 1 pod mới, chờ Ready, rồi mới bỏ 1 pod cũ. Mặc định của K8s là 25% / 25%, tức cho phép thiếu pod trong lúc chuyển. Không có `readinessProbe` thì K8s coi pod sẵn sàng ngay khi container chạy, và gửi request vào app chưa khởi động xong.

### Lúc tắt pod cũ: chỗ hay sót

Khi pod bị tắt, hai việc xảy ra **song song**, không chờ nhau:

```
      ┌─► kubelet: preStop → SIGTERM → chờ → SIGKILL
xoá pod
      └─► gỡ pod khỏi danh sách nhận request → các node cập nhật dần
```

App tắt **trước khi** mọi nơi kịp biết thì vẫn có request gửi tới và bị từ chối. Cách xử lý: đợi vài giây rồi mới SIGTERM.

```yaml
terminationGracePeriodSeconds: 45
containers:
  - lifecycle:
      preStop:
        sleep: { seconds: 5 }
```

`terminationGracePeriodSeconds` tính **gộp** cả `preStop`:

```
preStop (5) + tắt êm của Spring (30) + dư (10) = 45
```

Mặc định 30 giây là không đủ nếu thêm `preStop` 5 giây mà Spring vẫn được chờ 30 giây. Dạng `preStop.sleep` cần K8s tương đối mới; cụm cũ thì dùng `exec: { command: ["sleep", "5"] }`.

### Hai bản chạy cùng lúc

Trong lúc chuyển, bản cũ và bản mới **cùng phục vụ**. Hệ quả:

- **DB:** không đổi tên hay xoá cột trong cùng lần deploy. Làm theo 3 bước: thêm cột mới → chuyển code → lần sau mới xoá cột cũ.
- **Kafka, Redis:** bản cũ phải đọc được bản tin và cache do bản mới ghi. Chỉ thêm trường, đừng đổi nghĩa trường cũ.
- **Quay lại bản cũ** (`kubectl rollout undo`) chỉ đổi image, **không** quay lại DB.

Tài liệu: [Pod lifecycle](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/)

---

## 7. Co giãn

HPA tính số pod theo công thức:

```
số pod mới = làm tròn lên( số pod × mức đang dùng / mức mong muốn )
Ví dụ: 2 pod, CPU 140%, muốn 70% → 2 × 140/70 = 4 pod
```

- Phần trăm CPU tính theo **`requests`**, không phải theo máy. Không khai `requests` thì HPA theo CPU không tính được.
- Kiểm tra mỗi 15 giây; lệch dưới 10% thì bỏ qua; giảm pod thì chờ ổn định 5 phút.

### Thêm pod không phải lúc nào cũng nhanh hơn

| Nút cổ chai | Thêm pod thì |
|---|---|
| CPU của app | Nhanh hơn |
| Consumer Kafka | Chỉ nhanh hơn tới khi số luồng = số partition |
| Oracle chậm | **Tệ hơn**: thêm pod là thêm kết nối dồn vào DB |

Tính cho `config-engine-service`: pool kết nối tối đa 100 mỗi pod ([application.yml:38](../../code/backend/config-engine-service/src/main/resources/application.yml#L38)). Co giãn lên 5 pod là **500 kết nối** tới Oracle từ riêng service này. Trước khi đặt `maxReplicas` phải hỏi DBA giới hạn session.

File mẫu: [hpa.yaml](lab/k8s/hpa.yaml).

### Bảo trì node

`PodDisruptionBudget` giữ số pod tối thiểu khi quản trị viên dọn node. Nó chỉ áp dụng cho việc **chủ động**, không giúp gì khi node hỏng đột ngột. `minAvailable: 1` với `replicas: 1` sẽ chặn luôn việc dọn node.

Tài liệu: [HPA](https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/)

---

## 8. Chạy nhiều pod: những thứ code phải thay đổi

Chuyển từ 1 container (DEV) sang nhiều pod thì các giả định cũ sai:

| Thứ đang nằm trong một tiến trình | Vấn đề khi có nhiều pod | Hướng xử lý |
|---|---|---|
| Cache RAM | Mỗi pod một bản, lệch nhau | TTL ngắn + Pub/Sub (bài 1, mục 7) |
| `@Scheduled` | **Mọi pod cùng chạy** | ShedLock, hoặc nhận việc bằng khoá ở DB |
| `synchronized`, `ReentrantLock` | Chỉ khoá trong một pod | Khoá DB hoặc Redis |
| Hàng đợi trong RAM | Pod tắt là mất | Outbox (bài 2, mục 10) |
| File ghi ra đĩa | Pod khác không thấy, pod chết là mất | MinIO |
| Kết nối SSE, WebSocket | Người dùng nối pod 1, sự kiện ở pod 2 | Phát qua Redis Pub/Sub hoặc Kafka |

**Bài tập với code thật.** Dự án có vài `@Scheduled` trong `notify-service` và `report-service`, ví dụ `NotifyRetryJob` (mặc định 10 giây một lần) và `ReportOfflineService` (5 giây một lần). Mở từng file và trả lời: 2 pod cùng chạy thì có gửi trùng hoặc xuất trùng không? Cơ chế nào trong code chống lại điều đó? Phần này **chưa kiểm**, nên là câu hỏi thật chứ không có sẵn đáp án.

---

## 9. Bảo mật tối thiểu

```yaml
securityContext:
  runAsNonRoot: true
  runAsUser: 10001            # số, không phải tên
  allowPrivilegeEscalation: false
  readOnlyRootFilesystem: true
  capabilities: { drop: [ALL] }
```

(Trong [lab.yaml](lab/k8s/lab.yaml), hai dòng đầu đặt ở cấp pod, ba dòng sau ở cấp container.)

- **`runAsNonRoot` với user dạng tên.** Image khai `USER appuser` thì K8s không biết đó có phải root không và từ chối chạy. Các Dockerfile của dự án dùng tên, nên khi bật `runAsNonRoot` phải khai thêm `runAsUser` dạng số.
- **`readOnlyRootFilesystem`** cần gắn `emptyDir` vào `/tmp` vì Tomcat ghi tạm ở đó. Dự án còn ghi `logs/` và thư mục upload tạm, như chú thích trong [compose của category](../../code/backend/category-service/docker-compose.yml#L18) đã nêu.

---

## 10. Sổ tay sự cố

Trình tự luôn là: **`get` → `describe` → `logs` → `logs --previous`**.

```bash
kubectl -n lab get pods -o wide
kubectl -n lab describe pod <pod>          # phần Events ở cuối là quan trọng nhất
kubectl -n lab logs <pod> --previous       # log của lần chạy TRƯỚC khi chết
kubectl -n lab get events --sort-by=.lastTimestamp
kubectl -n lab port-forward svc/lab 8080:80
```

| Trạng thái | Nghĩa là | Xem gì |
|---|---|---|
| `Pending` | Chưa có node nhận | Events: `Insufficient cpu/memory`, chưa có đĩa |
| `ImagePullBackOff` | Không kéo được image | Sai tag, thiếu quyền registry |
| `CrashLoopBackOff` | App chết, K8s thử lại với khoảng chờ tăng dần tới 5 phút | `logs --previous` |
| `Running` nhưng `0/1` | Readiness hỏng | Events, gọi thử `/actuator/health/readiness` |
| `OOMKilled` | Vượt giới hạn RAM | `describe`: Last State |
| `CreateContainerConfigError` | Thiếu ConfigMap hoặc Secret | Events |
| `Terminating` mãi | Còn finalizer, hoặc node mất liên lạc | `kubectl get pod -o yaml`, `kubectl get nodes` |

**`CrashLoopBackOff` mà log không có lỗi?** Thường là liveness giết app đang khởi động. Tìm `Liveness probe failed` trong Events.

### Tình huống thật: health DOWN vì thứ không dùng

SIT chưa có RabbitMQ, nhưng Spring tự kiểm tra RabbitMQ trong `/actuator/health`. Kết quả là health DOWN và readiness của K8s hỏng, dù app chạy tốt. Dự án xử lý bằng cách tắt mục kiểm tra đó ở [backend-sit.yml:46](../../code/backend/category-service/src/main/resources/backend-sit.yml#L46). Chú thích này cũng gợi ý rằng probe đang trỏ vào `/actuator/health` tổng (suy luận). Nếu đúng thì nên chuyển sang hai đường dẫn riêng ở mục 3.

Tài liệu: [Debug pods](https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/)

---

## 11. Câu hỏi tự kiểm tra

1. `kubectl apply` thành công nhưng web vẫn bản cũ. Kiểm tra gì?
2. DB chết 2 phút, sau đó toàn bộ pod khởi động lại liên tục. Lỗi thiết kế ở đâu?
3. Service có 3 pod `Running` nhưng gọi thì bị từ chối. Kể 2 nguyên nhân.
4. Vì sao cần `preStop` dù app đã tắt êm?
5. HPA tăng từ 3 lên 9 pod, lag Kafka không giảm. Vì sao?
6. Sửa ConfigMap, app không đổi. Vì sao?
7. Đổi tên cột `QTY` thành `QUANTITY` trên hệ thống chạy liên tục. Làm thế nào?

<details><summary>Đáp án</summary>

1. `kubectl rollout status`, rồi xem pod mới có Ready không. Pod mới chưa Ready thì K8s giữ pod cũ, đúng như thiết kế. Cũng kiểm tra tag image có thật sự đổi không.
2. Liveness kiểm tra DB. Chỉ nên kiểm tra chính tiến trình.
3. Label của Service không khớp pod; hoặc pod chưa Ready nên không nằm trong danh sách nhận request.
4. Việc gỡ pod khỏi danh sách và việc gửi SIGTERM chạy song song. Không chờ thì request mới vẫn tới pod đã ngừng nhận.
5. Số luồng consumer đã vượt số partition, hoặc nút cổ chai nằm ở DB.
6. Đưa vào qua biến môi trường nên chỉ đọc lúc khởi động. Cần `rollout restart`.
7. Deploy 1: thêm cột `QUANTITY`, code ghi cả hai cột, đọc cột cũ. Chép dữ liệu cũ sang. Deploy 2: đọc cột mới, vẫn ghi cả hai. Deploy 3: chỉ dùng cột mới. Cuối cùng mới xoá `QTY`.

</details>

## Thực hành

- [ ] Cài `kind` ([hướng dẫn](https://kind.sigs.k8s.io/docs/user/quick-start/)), build image, `kind load docker-image lab:1.0`, `kubectl apply -f k8s/lab.yaml`.
- [ ] Xoá một pod, xem pod mới mọc lên. Giải thích ai tạo nó.
- [ ] Cố tình gây 4 lỗi rồi tự lần ra: sai tag image, sai label Service, thiếu ConfigMap, giới hạn RAM 100Mi.
- [ ] Trỏ `livenessProbe` vào `/actuator/health` rồi `kubectl scale deploy/redis --replicas=0`. Xem chuyện gì xảy ra với pod `lab`.
- [ ] Vừa gọi API liên tục vừa `kubectl rollout restart deployment/lab`. Đếm lỗi khi có và không có `preStop`.
- [ ] Tuần 8: viết manifest nháp cho `inventory-service` (probe, RAM tính theo bài 3, tắt êm, số pod, kết nối DB). Đem so với cấu hình thật của đội hạ tầng.
