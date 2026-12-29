package lab;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

import java.util.concurrent.CompletableFuture;

/** Bên GỬI. Trong dự án: DocCancelledPublisher (gửi sau khi giao dịch DB commit). */
@Component
public class VoucherCancelledPublisher {

    private final KafkaTemplate<String, String> kafka;
    private final JsonMapper json;
    private final String topic;

    public VoucherCancelledPublisher(KafkaTemplate<String, String> kafka, JsonMapper json,
                                     @Value("${lab.topic}") String topic) {
        this.kafka = kafka;
        this.json = json;
        this.topic = topic;
    }

    /** Key = voucherId: mọi sự kiện của CÙNG một phiếu vào cùng partition nên giữ đúng thứ tự. */
    public CompletableFuture<SendResult<String, String>> publish(VoucherCancelledEvent event) {
        return kafka.send(topic, event.voucherId(), json.writeValueAsString(event));
    }
}
