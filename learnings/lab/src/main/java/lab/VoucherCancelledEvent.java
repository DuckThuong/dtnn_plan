package lab;

/** Sự kiện "phiếu đã huỷ". Trong dự án: DocCancelledEvent. */
public record VoucherCancelledEvent(String voucherId, String reason) {
}
