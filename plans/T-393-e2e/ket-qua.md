# T-422 — E2E T-393: D20 (cảnh báo Loại KK ↔ căn cứ) + D7 (luật 77 R07 BBXNKL khi tạm bật INTERNAL) — 17/12/2026

Tổng: **AC-1 ĐẠT · AC-2 ĐẠT (dạng Gửi trình INTERNAL → Đã duyệt một bước, xem lưu ý) · AC-3 ĐẠT.**
Chi tiết DOM/response/ảnh: `d20-ket-qua.md` (D20), `d7-ket-qua.md` (D7). Chứng từ tạo mới: `tao-moi.tsv` (gộp D20 + D7).
Nền: FE local :4400 (có 42ae2ef9) + config-engine local :8104 (có 487a66c15) (+ bpm-service local :8086 cho D7) → DB DEV. Mật khẩu/token không ghi vào bằng chứng.

## AC-1 — D20 (luật 14256/14257, SEVERITY=WARN) — ĐẠT
| Ca | Loại KK | Căn cứ | Cảnh báo (DOM toast) | Lưu | Kết luận |
|---|---|---|---|---|---|
| 1 lệch | Đột xuất | trống | đúng câu 14256 "Loại kiểm kê là Đột xuất nhưng chưa có Số văn bản căn cứ… Bạn vẫn có thể lưu." | POST create 200, id 38242 | ĐẠT |
| 2 lệch | Định kỳ | 394/QĐ-CDTNN | đúng câu 14257 "Loại kiểm kê là Định kỳ nhưng đã có Số văn bản căn cứ… Bạn vẫn có thể lưu." | POST create 200, id 38243 | ĐẠT |
| 3 khớp | Định kỳ | trống | không | POST create 200, id 38245 | ĐẠT |
| 4 khớp | Đột xuất | 394/QĐ-CDTNN | không | PUT update 200, id 38243 (đường SỬA — tạo mới bị khoá chống trùng căn cứ chặn 400) | ĐẠT |

Phát sinh ngoài kế hoạch: 38247 (Đột xuất + trống căn cứ, cảnh báo đúng 14256, 200) — lỗi kịch bản, đã ghi tsv.

## AC-2 — D7 luật 77 R07 BBXNKL khi INTERNAL bật — ĐẠT
- LEAD bật 10:28 (`2f11ed2a1951`): DOC_TYPE 306 `SIGN_SUBMIT_MODES` EXTERNAL → `INTERNAL,EXTERNAL`; luật 10448 `approvalMethods` → `["REMOTE","EXTERNAL"]`.
- BBXNKL/0807/2026/CC-HN (id **38248**), người lập `admin_dtnn`, tạo qua menu (QĐ 1524/QĐ-CC-HN → ĐCNB → ⊕ BB xác nhận KL CVHT).

| Bước | Trước | Sau | Bằng chứng |
|---|---|---|---|
| Lưu | — | DuThao | POST create 200 |
| Gửi trình (người lập) | Dự thảo | popup "Hình thức trình ký" có "Trình duyệt trong hệ thống" → chọn → "Quy trình chưa có bước ký" → Xác nhận | PUT /38248/signers 200; PUT /38248/submit 200 |
| "Phê duyệt" | — | **DaDuyet**, SIGN_SUBMIT_MODE=INTERNAL, APPROVED_DATE 17/12, UPDATED_BY admin_dtnn 11:10:01 | response submit `approvalStatus:"DaDuyet"` + SELECT DOC_HEADER |

**Lưu ý bắt buộc:** BBXNKL **không có bước ký trong BPMN** (`BBXNKL_start → BBXNKL_endApproved`, `signer-plan.steps=[]`, DOC_SIGNATURE 0 dòng). Vì vậy R07 "tự Phê duyệt" chỉ kiểm được ở dạng **Gửi trình INTERNAL → Đã duyệt một bước (38248)** — không có thao tác "Phê duyệt" tách riêng để bấm. Người lập không bị chặn ở bước nào.
[Unverified] R07 có ràng buộc "người lập = Bên A" trong mã hay không — Bên A trên form là "CB Chi cục DTNN KV I", không trùng tài khoản đăng nhập.

## AC-3 — Rollback + chứng từ tạo mới — ĐẠT
- LEAD rollback 11:18 (`ba91dd3f99c1`, COMMIT) + refresh-cache 200.
- SELECT 11:19:02 (DEV, chỉ đọc):
  - `DOC_TYPE 306 BBXNKL.SIGN_SUBMIT_MODES = 'EXTERNAL'`, UPDATED_BY/AT = `tuyenhd-signer-keep-own-261204` / 2026-12-04 09:13:00 (đúng giá trị trước khi bật).
  - `DOC_FIELD_RULE 10448.RULE_PARAM = {"approvalMethods":["EXTERNAL"]}`, UPDATED_BY/AT = NULL (đúng giá trị trước).
- Chứng từ tạo mới (SELECT DOC_HEADER tạo từ 09:00 17/12 bởi `luong_chicuc2`/`admin_dtnn` = 5 dòng, khớp 5 dòng trong `tao-moi.tsv`): 38242, 38243, 38245, 38247 (QDNH, DuThao), 38248 (BBXNKL, DaDuyet). Id 38244/38246 xen giữa do `qa9.hn.tdk` tạo, không phải của bài này.
- Không sửa dữ liệu có sẵn (ngoài 38243 do chính bài tạo rồi sửa cho ca 4). Dữ liệu test chưa xoá — chờ trưởng nhóm quyết.
