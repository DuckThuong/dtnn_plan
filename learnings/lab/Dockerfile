# Chạy trước: gradlew bootJar
# Giai đoạn 1: tách jar thành các lớp (chỉ dùng lúc build, không nằm trong image cuối)
FROM eclipse-temurin:21-jre-alpine AS builder
WORKDIR /builder
COPY build/libs/lab-1.0.jar app.jar
RUN java -Djarmode=tools -jar app.jar extract --layers --destination extracted

# Giai đoạn 2: image chạy thật
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
# UID dạng số để K8s kiểm được runAsNonRoot
RUN addgroup -S -g 10001 app && adduser -S -u 10001 -G app app
# Thứ ít đổi đặt trước: sửa code chỉ phải đẩy lại lớp cuối
COPY --from=builder /builder/extracted/dependencies/ ./
COPY --from=builder /builder/extracted/spring-boot-loader/ ./
COPY --from=builder /builder/extracted/snapshot-dependencies/ ./
COPY --from=builder /builder/extracted/application/ ./
USER 10001
EXPOSE 8080
# Heap theo % RAM của container, nhờ vậy đổi giới hạn RAM không phải build lại image
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=60"
# Dạng mảng: java là tiến trình số 1 và nhận SIGTERM trực tiếp
ENTRYPOINT ["java", "-jar", "app.jar"]
