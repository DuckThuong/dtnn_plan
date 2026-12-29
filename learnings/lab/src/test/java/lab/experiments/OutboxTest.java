package lab.experiments;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.UUID;
import java.util.function.Consumer;

import static lab.experiments.KafkaLab.say;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** O1–O4: so cách "gửi sau commit" (đang dùng trong dự án) với outbox. Kafka được thay bằng một danh sách. */
class OutboxTest {

    private JdbcTemplate jdbc;
    private TransactionTemplate tx;

    @BeforeEach
    void setUp() {
        var ds = new DriverManagerDataSource("jdbc:h2:mem:" + UUID.randomUUID() + ";DB_CLOSE_DELAY=-1");
        jdbc = new JdbcTemplate(ds);
        tx = new TransactionTemplate(new DataSourceTransactionManager(ds));
        jdbc.execute("CREATE TABLE VOUCHER (ID VARCHAR(50) PRIMARY KEY, STATUS VARCHAR(20))");
        jdbc.execute("""
                CREATE TABLE OUTBOX_EVENT (
                  ID NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                  EVENT_KEY VARCHAR(200) NOT NULL, PAYLOAD VARCHAR(4000) NOT NULL,
                  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL, SENT_AT TIMESTAMP)""");
        jdbc.update("INSERT INTO VOUCHER VALUES ('PNK-1', 'APPROVED')");
    }

    @Test
    @DisplayName("O1 gửi sau commit: Kafka lỗi đúng lúc đó => phiếu đã huỷ nhưng sự kiện mất hẳn")
    void afterCommitLosesEvent() {
        List<String> kafka = new ArrayList<>();
        tx.executeWithoutResult(s -> {
            cancelVoucher();
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    try {
                        brokenKafka("PNK-1");
                        kafka.add("PNK-1");
                    } catch (RuntimeException e) {
                        // chỉ ghi log, giống DocCancelledPublisher
                    }
                }
            });
        });
        say("phiếu = " + voucherStatus() + ", Kafka nhận " + kafka + ", không có gì để gửi bù");
        assertThat(voucherStatus()).isEqualTo("CANCELLED");
        assertThat(kafka).isEmpty();
    }

    @Test
    @DisplayName("O2 outbox: Kafka lỗi thì sự kiện vẫn nằm trong bảng, lần chạy sau gửi bù")
    void outboxSurvivesKafkaOutage() {
        List<String> kafka = new ArrayList<>();
        tx.executeWithoutResult(s -> {
            cancelVoucher();
            saveEvent("PNK-1");
        });
        assertThatThrownBy(() -> relay(OutboxTest::brokenKafka)).hasMessage("Kafka chết");
        say("lần 1 Kafka chết, còn " + unsent() + " sự kiện chờ gửi");
        relay(kafka::add);
        say("lần 2 Kafka sống lại, đã gửi " + kafka + ", còn " + unsent());
        assertThat(kafka).containsExactly("PNK-1");
        assertThat(unsent()).isZero();
    }

    @Test
    @DisplayName("O3 outbox: nghiệp vụ rollback thì sự kiện cũng rollback")
    void rollbackLeavesNoEvent() {
        assertThatThrownBy(() -> tx.executeWithoutResult(s -> {
            cancelVoucher();
            saveEvent("PNK-1");
            throw new IllegalStateException("lỗi nghiệp vụ");
        })).hasMessage("lỗi nghiệp vụ");
        say("phiếu = " + voucherStatus() + ", sự kiện chờ gửi = " + unsent());
        assertThat(voucherStatus()).isEqualTo("APPROVED");
        assertThat(unsent()).isZero();
    }

    @Test
    @DisplayName("O4 outbox KHÔNG chống trùng: gửi xong chết trước khi đánh dấu => gửi 2 lần")
    void outboxCanDuplicate() {
        List<String> kafka = new ArrayList<>();
        tx.executeWithoutResult(s -> saveEvent("PNK-1"));
        assertThatThrownBy(() -> relay(key -> {
            kafka.add(key);
            throw new IllegalStateException("chết ngay sau khi gửi");
        })).hasMessage("chết ngay sau khi gửi");
        relay(kafka::add);
        say("Kafka nhận " + kafka + " => bên nhận idempotent thì kết quả vẫn là " + new LinkedHashSet<>(kafka));
        assertThat(kafka).containsExactly("PNK-1", "PNK-1");
    }

    private void cancelVoucher() {
        jdbc.update("UPDATE VOUCHER SET STATUS = 'CANCELLED' WHERE ID = 'PNK-1'");
    }

    private void saveEvent(String key) {
        jdbc.update("INSERT INTO OUTBOX_EVENT (EVENT_KEY, PAYLOAD) VALUES (?, ?)", key, "{\"voucherId\":\"" + key + "\"}");
    }

    /** Gửi theo thứ tự; lỗi ở đâu dừng ở đó để giữ thứ tự, lần chạy sau làm tiếp. */
    private void relay(Consumer<String> kafka) {
        for (var row : jdbc.queryForList("SELECT ID, EVENT_KEY FROM OUTBOX_EVENT WHERE SENT_AT IS NULL ORDER BY ID")) {
            kafka.accept((String) row.get("EVENT_KEY"));
            jdbc.update("UPDATE OUTBOX_EVENT SET SENT_AT = CURRENT_TIMESTAMP WHERE ID = ?", row.get("ID"));
        }
    }

    private static void brokenKafka(String key) {
        throw new IllegalStateException("Kafka chết");
    }

    private String voucherStatus() {
        return jdbc.queryForObject("SELECT STATUS FROM VOUCHER WHERE ID = 'PNK-1'", String.class);
    }

    private int unsent() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM OUTBOX_EVENT WHERE SENT_AT IS NULL", Integer.class);
    }
}
