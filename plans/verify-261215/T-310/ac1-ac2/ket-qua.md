# T-310: kiểm chứng AC-1 và AC-2 (Mã QHNS), 15/12/2026

Không sửa mã nguồn. Không tạo hay lưu chứng từ mới, nên không có `tao-moi.tsv`.

## Môi trường lúc chạy
- BE local config-engine :8114 **KHÔNG lên**. Log `plans/verify-261215/T-310/be-8114.err.log` báo: `'gradlew.bat' is not recognized as an internal or external command` (lệnh khởi động chạy sai thư mục).
- FE local :4400 đã lên (ng serve, proxy `plans/verify-261215/T-308/e2e/proxy.t308.json`; `/category/api/` trỏ DEV 10.15.24.72:8091, `/config-engine/api/` trỏ localhost:8114 lúc đó đang chết).
- Đăng nhập SSO bằng script `api-dev.js` **không lấy được Bearer**:
  - Qua web DEV :8095 thì không hiện ô username (hết 30 s).
  - Qua FE :4400 thì có đăng nhập nhưng không bắt được header Authorization nào.
  - Hệ quả: **không có ảnh UI và không có JSON form từ API**. Bằng chứng chỉ gồm DB DEV (chỉ đọc) và tệp mẫu in .docx trong repo.

## AC-1: BBXNKL, BBDC, BBGN bỏ ô Mã QHNS; bản in BBGN bỏ dòng QHNS; dữ liệu cũ còn nguyên

| Ý | Kết quả | Bằng chứng |
|---|---|---|
| Cấu hình ẩn ô trên DB DEV | **Đạt (ở mức cấu hình)** | `db-dev-query.txt` Q1: ô `BUDGET_REL_CODE` có `VISIBLE_WHEN=FALSE`, `UPDATED_BY=nhap-hang-261215-v85-ma-qhns-an-o`, cập nhật lúc 2026-12-15 15:37:14. Cụ thể: BBXNKL (DOC_TYPE_ID 306, field id **5480**), BBDC (281, **34485**), BBGN (403, **27672**). |
| Form trên giao diện thật không còn ô | **Chưa kiểm được** | BE :8114 không chạy, không lấy được token, nên không có ảnh. Cũng chưa xác minh `PUT /category/api/doc-type/refresh-cache` trên DEV đã được gọi hay chưa. |
| Bản in BBGN không còn QHNS | **Đạt một phần** | DB: `DOC_TEMPLATE_FIELD` id **9306** (BBGN, `${BUDGET_REL_CODE}`) có `STATUS=0` (`db-dev-query.txt` Q2). Tệp `code/backend/category-service/src/main/resources/doc-templates/BBGN-261210b.docx` có 0 lần "QHNS" và 0 lần "BUDGET_REL_CODE" (`docx-BBGN-261210b.txt`, dòng cuối). [Unverified] Tệp DEV đang gắn là `category/doc-templates/mauin-bbgn-261210b/bbgn-261210b.docx` trên MinIO. Tôi chưa tải được tệp này nên chưa so được với bản trong repo. Chưa in thử. |
| Dữ liệu cũ không bị xoá | **Đạt** | `db-dev-query.txt` Q3. Số dòng `DOC_ATTR` có `BUDGET_REL_CODE` (tổng / có giá trị): BBXNKL 429/337, BBDC 528/389, BBGN 191/101. Dòng sửa gần nhất là 2026-12-15 11:31, trước giờ chạy script (15:37), nên script không chạm `DOC_ATTR`. Ví dụ còn giá trị (Q4): BBGN id 38033 (`BBGN/0013/2026/CC-KV3`, "1223"), BBDC id 38030 ("1213"), BBXNKL id 29834 ("bm26_P8_HD224DV"). |

**Kết luận AC-1:**
- Cấu hình và dữ liệu cũ: **Đạt**.
- Hiển thị trên giao diện và bản in thật: **Chưa kiểm được**.

## AC-2: BKCH vẫn còn ô Mã QHNS; mẫu in đặt Mã QHNS ở đầu, cạnh "Đơn vị"

| Ý | Kết quả | Bằng chứng |
|---|---|---|
| Ô Mã QHNS của BKCH vẫn còn (cấu hình) | **Đạt (ở mức cấu hình)** | `db-dev-query.txt` Q1: BKCH (DOC_TYPE_ID 400), field id **32684**, `VISIBLE_WHEN=NULL`, sửa lần cuối 2026-11-09 bởi admin_dtnn (script không đụng). Placeholder id **12847** `STATUS=1` (Q2). Dữ liệu: 648 dòng, 420 có giá trị (Q3). |
| Ô hiện trên giao diện | **Chưa kiểm được** | Cùng lý do với AC-1: không có ảnh. |
| Mẫu in BKCH.docx | **Đạt với tệp trong repo** | `code/backend/tools/import-alignment/assets/BKCH.docx`, trích ra `docx-BKCH-assets.txt`: đoạn [1] `ĐƠN VỊ: ${ORG_UNIT}`, đoạn [2] `Mã QHNS: ${BUDGET_REL_CODE}`, trước tiêu đề "BẢNG KÊ CÂN HÀNG" ở đoạn [7]. Tệp có đúng 1 lần "QHNS". [Unverified] Tệp DEV đang gắn là `category/doc-templates/mauin-bkch-261117/2026/11/17/BKCH-lan9-261121.docx` (MinIO). Tôi chưa tải được tệp này để đối chiếu. |

**Kết luận AC-2:**
- Cấu hình và mẫu in trong repo: **Đạt**.
- Giao diện và tệp mẫu in đang gắn trên DEV: **Chưa kiểm được**.

## Tệp bằng chứng (`plans/verify-261215/T-310/ac1-ac2/`)
- `db-dev-query.txt`: các câu query DB DEV và kết quả (Q1 đến Q5).
- `docx-grep.ps1`: script trích nội dung `word/document.xml`.
- `docx-BKCH-assets.txt`, `docx-BBGN-261210b.txt`: nội dung trích từ hai tệp mẫu.
- `api-dev.js`: script SSO + GET doc-type + tải mẫu in từ category DEV. Chạy lỗi ở bước lấy token; không ghi token ra đâu cả.

## Việc cần làm tiếp
1. Khởi động lại BE :8114 từ thư mục `code/backend` (lỗi hiện tại là sai cwd).
2. Sửa bước lấy token: đọc token từ storage của FE hoặc dùng `lib.getToken` khi web DEV :8095 hoạt động lại.
3. Chụp form BBXNKL id 29834, BBDC id 38030, BBGN id 38033 và BKCH (ví dụ id 37888).
4. Tải hai tệp mẫu in DEV qua `GET /category/api/document/download?path=...` để đối chiếu.
5. Gọi `refresh-cache` nếu chưa gọi.
