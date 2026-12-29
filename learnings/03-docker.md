# Bài 3: Docker (tuần 6)

**Học xong bài này làm được:** giải thích container khác máy ảo ở đâu; viết Dockerfile build nhanh và image nhỏ; tính đúng RAM cho service Java; tắt service mà không làm hỏng request đang chạy; tự gỡ lỗi container không lên.

> Máy hiện chưa cài Docker, nên các lệnh `docker` trong bài **chưa chạy thử ở đây**. Phần chạy được không cần Docker (tách jar, khởi động từ bản đã tách, đo heap) đã đo thật và ghi rõ là số đo.

---

## 1. Container thật ra là gì

Container **không phải máy ảo nhỏ**. Nó là tiến trình bình thường của Linux, bị kernel che bớt tầm nhìn và giới hạn tài nguyên.

| Cơ chế của kernel | Làm gì | Hệ quả thấy được |
|---|---|---|
| Namespace | Che: tiến trình, mạng, ổ đĩa, tên máy riêng | Trong container, `ps` chỉ thấy vài tiến trình; `localhost` là chính container đó |
| Cgroup | Giới hạn: CPU, RAM | Vượt RAM thì bị kernel giết |
| Hệ thống file chồng lớp | Ghép các lớp image chỉ đọc + một lớp ghi | Xoá container là mất lớp ghi |

Hai hệ quả hay quên:

- **Chung kernel với máy chủ.** Khởi động nhanh, nhưng cách ly yếu hơn máy ảo. Vì vậy mới cần chạy non-root và bỏ bớt quyền.
- **`localhost` trong container là chính nó.** App trong container gọi `localhost:6379` thì không tới Redis ở container khác, phải gọi theo tên: `redis:6379`.

---

## 2. Image và lớp

Mỗi lệnh `RUN`, `COPY`, `ADD` tạo một lớp. Lớp đã tạo thì **không sửa được**, lớp sau chỉ che lớp trước.

### Xoá ở lớp sau không làm image nhỏ đi

```dockerfile
RUN wget https://…/big.zip        # lớp 1: +500 MB
RUN unzip big.zip && rm big.zip   # lớp 2: che big.zip, nhưng lớp 1 vẫn còn 500 MB
```

Phải tải, dùng và xoá **trong cùng một `RUN`**. Tương tự: `COPY` file mật khẩu rồi `RUN rm` thì file **vẫn lấy ra được** từ lớp trước.

### Cache build

Docker đi từ trên xuống. Lớp nào đổi thì **mọi lớp sau đó phải làm lại**.

- `COPY`: xét nội dung file có đổi không.
- `RUN`: chỉ xét **chuỗi lệnh**. `RUN apk upgrade` giữ nguyên chữ thì vẫn lấy cache cũ, dù kho gói đã có bản vá mới.

Quy tắc: thứ ít đổi đặt trên, thứ hay đổi đặt dưới.

Tài liệu: [Build cache](https://docs.docker.com/build/cache/) · [Cache invalidation](https://docs.docker.com/build/cache/invalidation/)

### Tách lớp cho Spring Boot

Jar Spring Boot chứa cả thư viện lẫn code. Sửa một dòng code thì cả jar thành file mới. Spring Boot cho phép tách ra:

```bash
java -Djarmode=tools -jar app.jar extract --layers --destination extracted
```

Số đo trên jar của lab:

| Lớp | Dung lượng | Khi sửa code |
|---|---|---|
| `dependencies` (thư viện) | 54.860 KB | Giữ nguyên, lấy từ cache |
| `application` (code của mình) | **16 KB** | Đẩy lại |

Mỗi lần deploy chỉ phải đẩy và kéo 16 KB thay vì hơn 50 MB. [Dockerfile của lab](lab/Dockerfile) viết theo cách này, gồm 2 giai đoạn: giai đoạn đầu tách jar, giai đoạn sau chỉ chép kết quả sang.

Đã kiểm trên máy: ghép 4 thư mục lại rồi chạy `java -jar app.jar` thì app khởi động bình thường. Chưa build image thật.

Tài liệu: [Efficient container images](https://docs.spring.io/spring-boot/reference/packaging/efficient.html) · [Multi-stage](https://docs.docker.com/build/building/multi-stage/)

---

## 3. Tiến trình số 1 và tín hiệu tắt

`docker stop` gửi **SIGTERM** cho tiến trình số 1, chờ 10 giây, chưa tắt thì gửi **SIGKILL** ([docker stop](https://docs.docker.com/reference/cli/docker/container/stop/)).

Vì vậy câu hỏi quan trọng là: *ai là tiến trình số 1?*

```dockerfile
ENTRYPOINT ["java", "-jar", "app.jar"]              # dạng mảng: java là số 1 ✓
ENTRYPOINT java $JAVA_OPTS -jar app.jar             # dạng chuỗi: sh là số 1, có thể không chuyển tín hiệu
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar app.jar"]   # exec: sh nhường chỗ cho java ✓
```

Java không nhận được SIGTERM thì Spring không tắt êm: request đang chạy đứt giữa chừng, consumer Kafka không kịp rời group.

**Muốn truyền tham số JVM mà vẫn giữ dạng mảng?** Dùng biến `JAVA_TOOL_OPTIONS`, JVM tự đọc. Các service của dự án làm cách này.

### Ba đồng hồ phải khớp nhau

```
request dài nhất  <  timeout tắt êm của Spring  <  thời gian chờ trước SIGKILL
                     (mặc định 30 giây)            (Docker 10 giây, K8s 30 giây)
```

Với mặc định của Docker thì điều kiện này **sai sẵn**: Spring xin 30 giây, Docker chỉ cho 10. Sửa trong compose:

```yaml
services:
  app:
    stop_grace_period: 40s
```

---

## 4. RAM của service Java

Lỗi hay gặp nhất: đặt giới hạn container bằng `-Xmx`. Heap chỉ là **một phần**.

```
RAM tiến trình = heap + metaspace + code cache + direct buffer + stack các luồng + bộ nhớ riêng của GC, JVM
```

Tính cho `config-engine-service` từ [Dockerfile](../../code/backend/config-engine-service/Dockerfile):

| Thành phần | Trần |
|---|---|
| Heap `-Xmx3g` | 3.072 MB |
| Metaspace | 512 MB |
| Code cache | 128 MB |
| Direct memory | 128 MB |
| Stack: 300 luồng Tomcat × 256 KB | 75 MB |
| **Cộng** | **khoảng 3,8 GB**, chưa kể GC và luồng khác |

Đặt giới hạn 3 GB cho service này thì có thể bị giết khi tải cao, dù heap chưa đầy.

### Hai kiểu hết RAM, hai cách xử lý khác nhau

| | `OutOfMemoryError: Java heap space` | OOMKilled (mã thoát 137) |
|---|---|---|
| Ai báo | JVM | Kernel |
| Có log Java không | Có | **Không**, log đứt ngang |
| Nguyên nhân | Heap đầy | Tổng RAM vượt giới hạn container |
| Hướng xử lý | Tìm rò rỉ, tăng `-Xmx` | Tăng giới hạn hoặc **giảm** `-Xmx` |

137 = 128 + 9 (SIGKILL). Lưu ý: 137 cũng xuất hiện khi `docker stop` hết thời gian chờ, nên phải xem thêm `OOMKilled` trong `docker inspect`.

### `-Xmx` cố định hay theo phần trăm

Số đo trên JDK 21, giả lập RAM bằng `-XX:MaxRAM`:

| RAM | Heap mặc định | Với `MaxRAMPercentage=60` |
|---|---|---|
| 512 MB | 128 MB | 308 MB |
| 1 GB | 256 MB | 616 MB |
| 2 GB | 512 MB | 1.230 MB |

Không khai gì thì JVM chỉ dùng **1/4 RAM** cho heap, rất phí. Dùng phần trăm thì đổi giới hạn RAM không phải build lại image; dùng `-Xmx` thì dễ đoán hơn. Chọn cách nào cũng được, miễn là chừa đủ phần ngoài heap.

Tài liệu: [Resource constraints](https://docs.docker.com/engine/containers/resource_constraints/)

---

## 5. Mạng và dữ liệu

### Mạng

Container cùng một mạng do mình tạo thì gọi nhau **bằng tên**. `ports: "8080:80"` nghĩa là *cổng máy chủ : cổng container*, chỉ cần khi gọi từ ngoài vào.

Dự án dùng mạng `dtnn-net` tạo sẵn (`external: true`), nhờ vậy gateway tìm được `category-service-api` dù nằm ở file compose khác.

**Bẫy riêng của Kafka.** Client nối tới địa chỉ ban đầu, broker trả về *địa chỉ quảng bá*, client nối lại theo địa chỉ đó. Quảng bá `localhost:9092` thì container khác nối được lần đầu rồi hỏng ở lần sau. [docker-compose.yml của lab](lab/docker-compose.yml) khai 2 địa chỉ: `kafka:19092` cho container, `localhost:9092` cho máy mình.

### Dữ liệu

| Cách | Dùng khi |
|---|---|
| Volume (`pgdata:/var/lib/…`) | Dữ liệu phải sống lâu hơn container |
| Bind mount (`./conf:/etc/app`) | Đưa file cấu hình từ máy vào |
| Không khai gì | Dữ liệu tạm, mất khi xoá container |

---

## 6. Compose

`depends_on` dạng ngắn chỉ chờ container **chạy**, không chờ dịch vụ bên trong **sẵn sàng**. Muốn chờ thật thì khai `healthcheck` và `condition: service_healthy`, như phần Redis trong lab.

Kể cả vậy, ứng dụng vẫn nên tự kết nối lại: Redis có thể khởi động lại lúc 3 giờ sáng, khi đó `depends_on` không giúp gì.

Tài liệu: [Compose](https://docs.docker.com/compose/) · [Dockerfile](https://docs.docker.com/reference/dockerfile/)

---

## 7. Bảo mật tối thiểu

| Việc | Vì sao | Dự án |
|---|---|---|
| Chạy non-root (`USER`) | Kẻ tấn công chiếm được app thì chưa có quyền root | Có |
| `cap_drop: ALL` | Bỏ các quyền đặc biệt của kernel | Có |
| `no-new-privileges` | Chặn leo quyền qua setuid | Có |
| `read_only: true` | Không ghi được mã độc vào image | Chưa bật, chú thích trong compose nêu rõ lý do |
| Tag theo mã commit, không `latest` | Biết chắc đang chạy bản nào, quay lại được | Có (`IMAGE_TAG=$CI_COMMIT_SHA`) |
| Không để bí mật trong image, `ARG`, `ENV` | `docker history` và `docker inspect` đọc được | Để trong `.env` trên máy chủ, không commit |

---

## 8. Phân tích code dự án

Đọc [category-service/Dockerfile](../../code/backend/category-service/Dockerfile) rồi tự tìm điểm cải thiện trước khi mở phần dưới.

<details><summary>Năm điểm đáng bàn</summary>

**1. Jar nằm trong image hai lần.** Dòng 25 `COPY … app.jar`, dòng 26 `RUN chown -R … /app`. Đổi chủ sở hữu khiến file bị chép sang lớp mới. Sửa: `COPY --chown=appuser:appgroup … app.jar` và bỏ dòng `chown`. *Kiểm chứng bằng `docker history <image>`: hai lớp cùng cỡ jar.*

**2. Không tách lớp thư viện.** Mỗi commit đẩy lại cả jar. Áp dụng cách ở mục 2.

**3. `apk upgrade` không chắc lấy bản vá mới.** Chuỗi lệnh không đổi thì Docker dùng lớp cũ trong cache. Cần build không cache định kỳ hoặc cập nhật image gốc.

**4. `HEALTHCHECK` ngắn hơn thời gian khởi động.** `start-period=30s`, sau đó 3 lần hỏng cách nhau 30 giây là `unhealthy`. Chú thích trong [.gitlab-ci.yml](../../code/backend/.gitlab-ci.yml#L255) ghi số đo ngày 08/09/2026: category 90,1 giây, notify 158,7 giây. Vậy notify sẽ bị báo `unhealthy` một lúc trước khi lên. Docker đơn lẻ không tự khởi động lại container `unhealthy`, và CI chờ tới khi `healthy` nên hiện không gây hỏng, nhưng ai nhìn `docker ps` lúc đó sẽ hiểu nhầm. Sửa: `--start-period=180s`.

**5. Thời gian tắt.** Các service đặt `shutdown: graceful`, không service nào đặt `timeout-per-shutdown-phase` (nên là 30 giây), và không file compose nào đặt `stop_grace_period` (nên là 10 giây). Request hoặc bản tin Kafka chạy quá 10 giây sẽ bị cắt mỗi lần deploy. Ảnh hưởng rõ nhất với việc chạy lâu như xuất báo cáo và gửi thông báo hàng loạt.

Điểm 1, 3, 4, 5 là suy ra từ file cấu hình và tài liệu Docker, **chưa đo trên máy chủ**.

</details>

Đọc tiếp [api-gateway/Dockerfile](../../code/backend/api-gateway/Dockerfile#L33): `ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS …"]` không có `exec`. Tiến trình số 1 là `sh` hay `java` còn tuỳ shell trong image, nên kiểm bằng `docker exec <container> ps`. Thêm `exec` trước `java` thì không phải đoán.

---

## 9. Sổ tay sự cố

| Triệu chứng | Kiểm tra | Thường là |
|---|---|---|
| Container thoát ngay | `docker logs`, `docker inspect -f '{{.State.ExitCode}}'` | 1: app lỗi (thiếu cấu hình); 127: sai lệnh; 137: bị giết |
| `Restarting` liên tục | `docker logs --tail 100` | Lỗi khởi động + `restart: unless-stopped` |
| `Connection refused` tới service khác | `docker exec <c> wget -qO- http://<tên>:<cổng>` | Gọi `localhost`, hoặc khác mạng |
| Sửa code mà container vẫn bản cũ | `docker inspect -f '{{.Image}}'` | Quên build, dùng tag `latest` |
| Đĩa đầy | `docker system df` | Image và cache cũ |
| App chậm, CPU máy chủ còn rảnh | `docker stats` | Chạm giới hạn CPU của container |

`docker system prune -a --volumes` xoá cả dữ liệu trong volume không còn dùng. Không chạy trên máy chủ chung.

---

## 10. Câu hỏi tự kiểm tra

1. Vì sao `RUN rm secret.txt` không giấu được file đã `COPY` ở lớp trước?
2. Sửa một dòng Java, vì sao Dockerfile một lớp jar phải đẩy lại hơn 50 MB?
3. Service có `-Xmx2g` trong container giới hạn 2 GB. Chuyện gì có thể xảy ra?
4. Container thoát mã 137, log Java không có lỗi gì. Xem gì tiếp theo?
5. App trong container nối `localhost:9092` không được, trên máy mình thì được. Vì sao?
6. `shutdown: graceful` đã bật mà deploy vẫn đứt request. Kể 2 nguyên nhân.

<details><summary>Đáp án</summary>

1. Lớp cũ không sửa được, lớp mới chỉ che đi. Ai có image đều giải nén được lớp cũ.
2. Jar là một file; nội dung đổi thì cả lớp đổi.
3. Heap đầy 2 GB cộng metaspace, stack… vượt 2 GB, kernel giết với mã 137.
4. `docker inspect` xem `OOMKilled`. Là `true` thì vượt RAM. Là `false` thì bị giết từ ngoài, hay gặp nhất là `docker stop` hết 10 giây.
5. `localhost` trong container là chính container đó. Phải gọi theo tên service và dùng đúng địa chỉ quảng bá.
6. Java không phải tiến trình số 1 nên không nhận SIGTERM; hoặc request chạy lâu hơn 10 giây chờ của Docker.

</details>

## Thực hành

- [ ] Cài Docker Desktop, chạy `docker compose up -d --build` trong `lab/`, gọi thử API.
- [ ] Sửa một dòng Java, build lại. Lớp nào ghi `CACHED`?
- [ ] `docker history lab:1.0`: tìm lớp thư viện và lớp code.
- [ ] Thêm vào lab một API ngủ 20 giây. Gọi nó rồi `docker stop`. Request có xong không? Thêm `stop_grace_period: 40s` rồi thử lại.
- [ ] Chạy app với `--memory=200m`, gọi liên tục cho tới khi chết. Xem mã thoát và `OOMKilled`.
- [ ] Viết lại Dockerfile của `category-service` ra một file nháp trong `lab/`, áp dụng 5 điểm ở mục 8, so dung lượng.
