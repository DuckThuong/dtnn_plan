# T-307 / D14 — E2E BKCH ô Điểm kho lọc theo hợp đồng

- Script: `code/backend` commit `603a31902` — `config-engine-service/src/main/resources/db/data-261215-bkch-diem-kho-theo-hop-dong.sql` (+ `-ROLLBACK.sql`). LEAD chạy DEV 15/12 13:43 (SO=1 DAT=1, refresh-cache 200).
- Kiểm DB sau chạy: DOC_TYPE_FIELD_ID 32688 `DEPENDS_ON='DECISION_NO,CONTRACT_NO?'`, SOURCE_REF chứa `SYNC_CONTRACT_SITE`.
- Cách chạy: `node scripts/t307-e2e.js` — đăng nhập SSO thật web DEV (tài khoản `DTNN_ADMIN_*`), gọi `GET /config-engine/api/business-minutes/field-options?code=BKCH&fieldKey=WAREHOUSE_ID&p.DECISION_NO=..&p.CONTRACT_NO=..` (chỉ đọc). Bằng chứng: `T-307/e2e-*.json`.
- Phạm vi kiểm: mức API qua gateway DEV (cùng endpoint FE gọi khi mở ô). BE/FE local không chạy (cổng 4400/808x đóng); không đổi Java/FE nên không có rule Sonar.

## Dữ liệu
- QĐ `91/CV-CC-TEST` (NHAP_DTHAU): view mở nhánh cho 2 điểm kho — 9 Phúc Lý, 10 Đông Anh. Ô Hợp đồng trả `ab27v1t2_test7_HD01/02/03`.
- HĐ `ab27v1t2_test7_HD01` (MUA_BAN) khai 1 điểm kho: 9 Phúc Lý.
- HĐ `QT2910-LT-KH/HĐMB` (MUA_BAN) không có dòng SYNC_CONTRACT_SITE.
- QĐ `04/QĐ-CC-KV2` (NHAP_DCNB): điểm kho 100001/100016/100030; ô Hợp đồng trả `QDNH315-01/HĐVC` (khai 9 + 100001).

## Kết quả
| Ca | Tham số | HTTP | Số nút | Kết luận |
|---|---|---|---|---|
| ca0 chưa chọn HĐ | 91/CV-CC-TEST | 200 | 3046 (có 9 và 10) | Mốc so sánh |
| ca1 HĐ có khai điểm kho | + ab27v1t2_test7_HD01 | 200 | 2372 (có 9, KHÔNG có 10) | **Đạt** — bớt 674 nút = đúng số nút cây con của Đông Anh 10 (SQL: 674); 2372 là tập con của ca0 |
| ca2 HĐ chưa khai | + QT2910-LT-KH/HĐMB | 200 | 3046, trùng hệt ca0 | **Đạt** — không lọc thêm |
| ca3 ĐCNB chưa chọn HĐ | 04/QĐ-CC-KV2 | 200 | 46 (100001/100016/100030) | Mốc |
| ca3 ĐCNB + HĐ vận chuyển | + QDNH315-01/HĐVC | 200 | 46, trùng hệt; không thêm 9 | **Đạt** — ĐCNB không lọc theo HĐ, giữ theo QĐ |

## Ghi chú
- Ca2 chỉ thử được ở mức API: nguồn ô Hợp đồng BKCH (DOC_TYPE_FIELD_ID 32681) chỉ liệt kê HĐ có SYNC_CONTRACT_SITE nên HĐ chưa khai điểm kho không xuất hiện trong danh sách chọn trên giao diện.
- ĐCNB vẫn theo view `V_NH_LOCATION_SOURCE` (dòng Đến) — lệch với luật "bảng QĐ giao NV" đã ghi ở `A67-ra/ket-qua.md`, chờ D48.
- Không tạo dữ liệu nghiệp vụ; thay đổi DB duy nhất là script LEAD đã chạy (ghi tao-moi.tsv).
