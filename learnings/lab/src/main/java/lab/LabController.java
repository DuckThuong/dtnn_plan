package lab;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.concurrent.TimeUnit;

@RestController
public class LabController {

    private final VoucherCancelledPublisher publisher;
    private final CardService cards;
    private final RateLimiter limiter;

    public LabController(VoucherCancelledPublisher publisher, CardService cards, RateLimiter limiter) {
        this.publisher = publisher;
        this.cards = cards;
        this.limiter = limiter;
    }

    /** Trả 202: "đã nhận", việc huỷ thẻ do consumer làm sau. */
    @PostMapping("/vouchers/{id}/cancel")
    public ResponseEntity<Map<String, Object>> cancel(@PathVariable String id,
                                                      @RequestParam(defaultValue = "") String reason) throws Exception {
        var meta = publisher.publish(new VoucherCancelledEvent(id, reason)).get(10, TimeUnit.SECONDS)
                .getRecordMetadata();
        return ResponseEntity.accepted().body(Map.of("partition", meta.partition(), "offset", meta.offset()));
    }

    @GetMapping("/cards/{id}")
    public ResponseEntity<Map<String, Object>> card(@PathVariable String id,
                                                    @RequestHeader(name = "X-Client", defaultValue = "demo") String client) {
        if (!limiter.allow(client)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", "Gọi quá nhanh"));
        }
        return ResponseEntity.ok(Map.of("voucherId", id, "status", cards.getStatus(id)));
    }
}
