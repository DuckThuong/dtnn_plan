# T-356 — PM-2548: bằng chứng AC trên DEV (16/12/2026)

## Trạng thái DB
- LEAD chạy `update-nhap-hang-261216-pm2548-qlvb-thay-the-loc-can-cu.sql` (mã c28201b469ae, COMMIT, 11:29–11:30). ROLLBACK mã b551f39c5794; LEAD đã đối chiếu MD5 khớp `FACDB9F1…` với bản DEV trước khi chạy (bản sau PM-2540 db0f7fbb33f2).
- Kiểm lại DOC_TYPE_FIELD 30846 sau script: `DEPENDS_ON = DECISION_KIND,DECISION_NO,ISSUING_ORG_NAME,METHOD?,GOODS_CATEGORY_CODE?`, SOURCE_REF 2016 ký tự, UPDATED_BY `nhap-hang-261216-pm2548`.
- `PUT /category/api/doc-type/refresh-cache` → HTTP 200.
- `DECISION_NO` KHÔNG có `?` ⇒ khi căn cứ trống FE không gọi nguồn, ô Văn bản bị thay thế không có lựa chọn.

## Gọi field-options thật (GET /config-engine/api/business-minutes/field-options?code=QDNH&fieldKey=REPLACED_DOC_NO, ISSUING_ORG_NAME=Chi cục DTNN khu vực I)

| Ca | Tham số khác | HTTP | data | Kết luận |
|---|---|---|---|---|
| AC-1a | kind=giao nhiệm vụ nhập hàng cho các điểm kho, DECISION_NO=141/CV-DTNN, METHOD=NHAP_DTHAU, GOODS=LT | 200 | [07/QĐ-CC-HN] | Đạt — không có 09, 16/QĐ-CC-HN (trước script cùng bộ lọc ra 77 dòng) |
| AC-1b | như trên, DECISION_NO=142/CV-DTNN | 200 | [09/QĐ-CC-HN] | Đạt — không có 07 |
| AC-2 | kind=Quyết định nhập kho, DECISION_NO=0011/QĐ-QLVB (thay thế E2E261013-DTHAULT-GNV/QĐ-CCHN) | 200 | [E2E261013-DTHAULT-NK2/QĐ-CCHN, E2E261013-DTHAULT-NK/QĐ-CCHN] | Đạt — QĐ căn cứ X vẫn hiện khi chọn X' |
| AC-2 đối chứng | DECISION_NO=E2E261013-DTHAULT-GNV/QĐ-CCHN | 200 | cùng 2 dòng | Đạt |
| AC-3a | AC-1a bỏ METHOD, GOODS_CATEGORY_CODE | 200 | [07/QĐ-CC-HN] | Đạt |
| AC-3b | DECISION_NO=01/CV-DTNN, không METHOD/GOODS | 200 | [1490/QĐ-CC-HN] (COMPLETED_AT 02/12/2026) | Đạt — nhánh đã Kết thúc vẫn chọn được |
| AC-3b đối chứng | DECISION_NO=E2E1114R2-LTKH-lt-dthau-CUC/QĐ-CDTKV1 | 200 | [601/QĐ-CC-HN] (COMPLETED_AT 15/11/2026) | Đạt |

Request/response đầy đủ (kèm traceId): `evidence/T-356-pm2548-field-options/*.txt` (đã soát: không chứa token/mật khẩu). Các tệp do PowerShell job ghi hiển thị `Đ` thành `─É` — lỗi mã trang của console khi ghi, không phải dữ liệu API (AC-1a gọi trực tiếp ra `Đ` đúng).

## AC-4
- `./gradlew :config-engine-service:test --tests "*ReplacedDocSource*"` → EXIT 0; `ReplacedDocSourceCanCuScriptTest` 4/4, `ReplacedDocSourceScriptTest` 4/4, 0 lỗi.

## Giải thích (tóm tắt, chi tiết ở `.aat/wt/dev-qlnh-t-364-b6f4d/plans/T-PM2548/phan-tich-du-lieu-va-kich-ban-e2e.md`)
- 07/QĐ-CC-KV1 hiện với mọi căn cứ: bản sau PM-2540 đã bỏ điều kiện căn cứ (DEPENDS_ON không có DECISION_NO), nên mọi QĐ Đã duyệt cùng loại/đơn vị/Hình thức/Loại hàng hiện bất kể căn cứ. Tái hiện trên DEV bằng dữ liệu tương đương (77 dòng trước script → 1 dòng sau script).
- [Unverified] SIT: 07/QĐ-CC-KV1, 28/QĐ-CC-HN, 29/QĐ-CC-HN, SYNC-261124B-NH-LT-006/QĐ-CDTNN không có trên DEV; SIT không truy cập được. [Inference] Sau script, 28/QĐ-CC-HN (PM-2540) vẫn hiện khi chọn đúng căn cứ của nó hoặc căn cứ thay thế trong chuỗi, giống ca AC-1/AC-2 trên DEV.
- Câu hỏi BA (docs quan-ly-van-ban.md:324): `.aat/wt/dev-qlnh-t-364-b6f4d/plans/T-PM2548/cau-hoi-ba.md`.
