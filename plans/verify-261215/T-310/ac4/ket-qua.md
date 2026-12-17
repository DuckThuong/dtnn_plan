# T-310 AC-4 (D17) — BBGN đại diện bên giao tự điền theo hợp đồng (15/12 16:05–16:12)

Nguồn: MCP `oracle` DEV dtnn_business (chỉ đọc). Kiểm lại bởi ghế chính.

## Cấu hình trên DEV — ĐÃ CÓ (Khớp, không cần script mới cho T-310)
| field id | FIELD_KEY | Nhãn | WIDGET | DEFAULT_EXPR | DEPENDS_ON | SOURCE_REF | UPDATED_BY / lúc |
|---|---|---|---|---|---|---|---|
| 30864 | DELIVERER_NAME | Họ và tên (đại diện bên giao) | INPUT | SOURCE_VALUE() | CONTRACT_NO | `SELECT REP_NAME VALUE FROM SYNC_CONTRACT WHERE CONTRACT_NO=:CONTRACT_NO AND STATUS=1` | `nhap-hang-261214-bbgn-dai-dien-ben-giao-theo-hd` 14/12 15:36 |
| 27660 | DELIVERER_ORG | Tên đơn vị bên giao | INPUT | SOURCE_VALUE() | CONTRACT_NO | `SELECT SUPPLIER_NAME VALUE FROM SYNC_CONTRACT …` | `bbgn-moi-luong-261210` 10/12 |
| 27671 | SUPPLIER_NAME | Đơn vị cung cấp hàng | LABEL/ALWAYS | — | CONTRACT_NO | SYNC_CONTRACT.SUPPLIER_NAME | 28/10 |

VISIBLE_WHEN của 30864: `DIRECTION='IMPORT' AND METHOD IN ('NHAP_DTHAU','NHAP_KHAC','NHAP_TTIEP','NHAP_CLKK_DK','NHAP_CLKK_CUC')`.
Ghi chú: trong nhánh code không có commit `[D17]` riêng — cấu hình đã chạy trên DEV từ 14/12 (script `nhap-hang-261214-bbgn-dai-dien-ben-giao-theo-hd`).

## Dữ liệu
- SYNC_CONTRACT có REP_NAME và đã gắn BBGN: chỉ 1 bản — BBGN 21954 (`QA9-KT-DC-LT/HĐVC`, REP_NAME "Đại diện QA9-KT-DC", tạo 18/11 — trước cấu hình nên DELIVERER_NAME trống, đúng kỳ vọng: không tự sửa dữ liệu cũ).

## Kết luận
- Cấu hình: ĐẠT (Khớp).
- Giao diện (chọn hợp đồng → ô Họ và tên tự điền): CHƯA kiểm được trước hạn — FE :4400 mở route `/document-dynamic/menu/NHAP_HANG_QT/<id>` trả "404 - Page Not Found" (xem `../ac3-ac5/local/00-goc-37878.png`); BE local :8114 lên lúc 16:09 (`../be-8114-r3.log`).
