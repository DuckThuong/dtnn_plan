package lab;

import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

/** Bên NHẬN. Trong dự án: DocCancelledKafkaListener. */
@Component
public class VoucherCancelledListener {

    private static final Logger log = LoggerFactory.getLogger(VoucherCancelledListener.class);

    private final CardService cards;
    private final JsonMapper json;

    public VoucherCancelledListener(CardService cards, JsonMapper json) {
        this.cards = cards;
        this.json = json;
    }

    /** Ném lỗi ra ngoài ⇒ KafkaConfig cho thử lại, hết lượt thì chuyển sang topic "-dlt". */
    @KafkaListener(topics = "${lab.topic}")
    public void onMessage(ConsumerRecord<String, String> message) {
        log.info("nhận key={} partition={} offset={}", message.key(), message.partition(), message.offset());
        VoucherCancelledEvent event = json.readValue(message.value(), VoucherCancelledEvent.class);
        boolean changed = cards.cancel(event.voucherId());
        log.info("partition={} offset={} phiếu={} -> {}", message.partition(), message.offset(), event.voucherId(),
                changed ? "đã huỷ thẻ" : "bỏ qua, thẻ đã huỷ từ trước");
    }
}
