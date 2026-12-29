# Chạy trước: gradlew bootJar
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY build/libs/lab-1.0.jar app.jar
USER app
EXPOSE 8080
# Heap theo % RAM của container, nhờ vậy đổi giới hạn RAM không phải build lại image
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=60"
ENTRYPOINT ["java", "-jar", "app.jar"]
