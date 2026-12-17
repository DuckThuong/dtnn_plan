# T-299 — Kế hoạch Playwright E2E D1 (chuẩn bị sẵn, CHƯA CHẠY)

Chỉ chạy khi LEAD báo "đã bật" (GUARD_ON = 1). Không commit FE, không ghi DB. Mật khẩu lấy từ `phong/bi-mat.env` (DEV_ACC_LUONG_CHICUC2_*, DTNN_ADMIN_*, tài khoản HN), không ghi ra bằng chứng.
FE: http://localhost:4400 · BE: :8104.

| Bước | Thực hiện (MCP playwright) | Bằng chứng |
|---|---|---|
| 0 | Đăng nhập KV2; `browser_evaluate` fetch `GET /api/business-minutes/37255` và `/32104` bằng token phiên | JSON: periodLockedReason / canReject / canChangeSigner |
| 1 | Mở chứng từ 37255 (Việc của tôi / DS BKCH KV2); `snapshot` tìm `[data-testid=period-locked-notice]`; kiểm không có nút Đổi người ký, nút Từ chối disabled | ảnh `t299-37255-ui.png` |
| 2 | `browser_evaluate` fetch `PUT /api/business-minutes/37255/reject` {lý do "E2E D1"}; đăng nhập admin, fetch `PUT .../reassign` và `.../signer-admin` | status 400 + message "Dữ liệu tháng 12/2026 đã chốt, không thể thực hiện."; DB 37255 vẫn ChoDuyet |
| 3 | Mở 32104: không có cảnh báo, Từ chối bật, Đổi người ký hiện; mở hộp thoại rồi **Huỷ** (không xác nhận) | ảnh `t299-32104-ui.png` |
| 4 | Đăng nhập tài khoản HN (Chi cục đi), mở 37255 qua Việc của tôi: cùng câu báo, không Từ chối/Đổi người ký | ảnh `t299-37255-hn.png` |
| 5 | Báo LEAD chạy HOÀN; sau đó GET 37255 ⇒ periodLockedReason null | JSON |

Lưu ý: route FE chi tiết chứng từ và đường dẫn API reassign/signer-admin xác nhận lúc chạy (qua network requests), không đoán trước.
