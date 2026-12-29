plugins {
    java
    id("org.springframework.boot") version "4.0.9"   // cùng bản với code/backend
    id("io.spring.dependency-management") version "1.1.7"
}

group = "lab"
version = "1.0"

java {
    toolchain { languageVersion = JavaLanguageVersion.of(21) }
}

repositories { mavenCentral() }

dependencies {
    implementation("org.springframework.boot:spring-boot-starter-webmvc")
    implementation("org.springframework.boot:spring-boot-starter-actuator")
    implementation("org.springframework.boot:spring-boot-starter-kafka")
    implementation("org.springframework.boot:spring-boot-starter-data-redis")

    testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
    testImplementation("org.springframework.boot:spring-boot-starter-kafka-test")
    testImplementation("com.github.fppt:jedis-mock:1.1.22")   // Redis giả lập thuần Java, không cần Docker
    testImplementation("org.springframework.boot:spring-boot-starter-jdbc")   // thí nghiệm outbox
    testImplementation("com.h2database:h2")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.withType<JavaCompile>().configureEach {
    options.encoding = "UTF-8"
    options.compilerArgs.add("-parameters")
}

tasks.withType<Test>().configureEach {
    useJUnitPlatform()
    maxParallelForks = 3   // mỗi lớp test một tiến trình, chạy song song cho nhanh
    testLogging { events("passed", "failed", "skipped") }
    // In các dòng ">> ..." của thí nghiệm ra màn hình
    addTestOutputListener(object : TestOutputListener {
        override fun onOutput(test: TestDescriptor, event: TestOutputEvent) {
            event.message.lines().filter { it.startsWith(">>") }.forEach { println("    $it") }
        }
    })
}
