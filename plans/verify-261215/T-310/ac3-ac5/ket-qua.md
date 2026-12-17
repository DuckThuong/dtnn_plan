# T-310 — E2E AC-3 / AC-5 (Năm kế hoạch BBĐC / LNK) — 15/12/2026

Không sửa mã nguồn, không tạo chứng từ (tao-moi.tsv không ghi dòng nào).

## Môi trường
- FE local :4400 LÊN (ng serve, proxy `plans/verify-261215/T-308/e2e/proxy.t308.json`, config-engine -> localhost:8114).
- BE local :8114 KHÔNG LÊN: `plans/verify-261215/T-310/be-8114.err.log` = "'gradlew.bat' is not recognized…". Cổng 8114 đóng khi kiểm.
- Thử E2E giao diện: script `ac3-ac5/ui-ac3-ac5.js` (SSO thật DTNN_ADMIN, chuyển /config-engine/api sang BE DEV 10.15.24.72:8095 bằng route trình duyệt, chặn create/update/submit). Đăng nhập được (`_login.png`), nhưng mở `/document-dynamic/menu/NHAP_HANG_QT/37878?docCode=QDNH&mode=view` ra "404 - Page Not Found" (`00-goc-37878.png`), không thấy nút "+" trên cây (ui-log: addTitles=[]). Chưa tìm ra nguyên nhân 404 trong hạn giờ ([Inference] có thể do mã menu/route hoặc do chuyển hướng config-engine sang DEV — chưa kiểm chứng).

## Cấu hình trên DB DEV (đã xác nhận) — `ac3-ac5/01-db-dev-cau-hinh.txt`
| Loại | field id | Section/Sort | WIDGET | READONLY_WHEN | DEFAULT_EXPR | DEPENDS_ON | SOURCE_KIND |
|---|---|---|---|---|---|---|---|
| BBDC.PLAN_YEAR | 34455 | S01_BASIS/2 | LABEL | ALWAYS | SOURCE_VALUE() | DECISION_NO | SQL (năm VB cấp Cục LVL='3' gốc cây) |
| LNK.PLAN_YEAR | 35402 | S01_INFO/0 | LABEL | ALWAYS | SOURCE_VALUE() | DECISION_NO | SQL (sao y BBDC) |
- UPDATED_BY/CREATED_BY khớp script v85 / d45 => hai script đã chạy trên DEV.
- Dữ liệu kiểm: gốc cây Cục **37875 `391/QĐ-CDTNN`** (ISSUER_LEVEL 3, năm 2026) -> con 37878 `20/QĐ-CC-KV3` (cấp 4). Chạy chính SOURCE_REF với :DECISION_NO='20/QĐ-CC-KV3' trả **2026**. BBDC 38131 (T-288) trên nhánh này có PLAN_YEAR=2026.
- Hạn chế: mọi gốc cây Cục trên DEV xem được đều năm 2026 = năm hiện tại, nên chưa phân biệt được "năm gốc cây" với "năm hiện tại".

## Kết luận
- **AC-3 (BBĐC: Năm KH tự điền theo gốc cây + khoá): CHƯA KIỂM ĐƯỢC trên giao diện.** Bằng chứng cấu hình: field 34455 LABEL + READONLY_WHEN=ALWAYS + nguồn SQL gốc cây Cục, giá trị tính được 2026 cho gốc 37875. Chưa có ảnh/DOM thuộc tính disabled/readonly.
- **AC-5 (LNK có ô Năm KH tự điền, khoá): CHƯA KIỂM ĐƯỢC trên giao diện.** Bằng chứng cấu hình: field 35402 đã có trên LNK, đứng đầu S01_INFO (SORT 0), LABEL + ALWAYS + cùng nguồn SQL. Chưa có ảnh/DOM.

## Tệp
- `plans/verify-261215/T-310/ac3-ac5/01-db-dev-cau-hinh.txt` — truy vấn + kết quả DB DEV.
- `plans/verify-261215/T-310/ac3-ac5/ui-ac3-ac5.js` — script E2E (dùng lại được khi BE :8114 lên: bỏ khối route sang DEV).
- `plans/verify-261215/T-310/ac3-ac5/_login.png`, `00-goc-37878.png`, `ui-log.json` — lần chạy UI thất bại (404).

## Việc cần làm tiếp (đề xuất cho ghế chính)
1. Khởi động lại BE config-engine :8114 (lỗi gradlew.bat — chạy từ đúng thư mục có gradlew hoặc dùng gradle wrapper của code/backend).
2. Xác định đúng URL màn có cây (menu code chứa QDNH nhập) rồi chạy lại `ui-ac3-ac5.js <id>:<docCode>`; script đã đọc DOM `disabled/readOnly/aria-disabled` quanh nhãn "Năm kế hoạch".
