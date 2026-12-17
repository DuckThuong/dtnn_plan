# D7 (= V84-Q13, luật 77 R07) — BBXNKL tạm bật INTERNAL trên DEV — kết quả (T-426 / T-422-B)

Trạng thái: LEAD đã BẬT 10:28 (mã `2f11ed2a1951`); E2E xong 11:10 (AC-2 ĐẠT, mục 4); LEAD TẮT 11:18 (`ba91dd3f99c1`); SELECT 11:19 xác nhận về EXTERNAL (AC-3 ĐẠT, mục 5). Cập nhật: 17/12/2026 11:20.
Căn cứ: chat 17/12 09:10 "1 2 3 4 OK", mục (4) — tạm bật INTERNAL cho BBXNKL trên DEV, kiểm xong tắt lại ngay.

## 1. Hiện trạng TRƯỚC khi bật (SELECT chỉ đọc, DEV 10.15.24.105 / DTNN_BUSINESS, 17/12/2026)

`ACTION_POLICY 10448` thực ra là dòng `DOC_FIELD_RULE` (RULE_KIND='ACTION_POLICY'); `SIGN_SUBMIT_MODES` là cột của `DOC_TYPE`.

| Bảng | Khoá | Cột | Giá trị |
|---|---|---|---|
| DOC_FIELD_RULE | 10448 (DOC_TYPE_FIELD 5482 = ô DOC_NO của DOC_TYPE 306 BBXNKL, APPLY_WHEN `DIRECTION = 'IMPORT'`, SEVERITY ERROR, STATUS 1) | RULE_PARAM | `{"approvalMethods":["EXTERNAL"]}` |
| DOC_FIELD_RULE | 10448 | CREATED_BY / UPDATED_BY | `thuongtd6-kyso-261104` / NULL |
| DOC_TYPE | 306 (`BBXNKL`) | SIGN_SUBMIT_MODES | `EXTERNAL` |
| DOC_TYPE | 306 | UPDATED_BY / UPDATED_AT | `tuyenhd-signer-keep-own-261204` / 2026-12-04 09:13:00 |
| DOC_TYPE | 306 | REQUIRE_APPROVAL / STATUS / EXT_SIGN_ENDPOINT | 1 / 1 / NULL |

Các luật ACTION_POLICY khác của BBXNKL (cùng DOC_TYPE_FIELD 5482): 13801 `signerKeepOwnSteps:true`, 10906 `signerChoiceRequired/signerFormAssignedLocked/signCreatorBlockOnly:true`, … — **không** có luật nào khai `creatorCannotDecide`.
ITG_ENDPOINT trên DEV: `SIGN_PDF` ACTIVE=1, `SIGN_SIM` ACTIVE=0.

## 2. Phát hiện quan trọng (cần LEAD biết trước khi chạy)

- BE `DocApprovalMethodService.compute` (config-engine-service) quyết định hình thức Gửi duyệt theo **`ACTION_POLICY.approvalMethods`**; `grep -i sign_?submit_?modes` trong `code/` (trừ inventory-service) **không có chỗ nào đọc `DOC_TYPE.SIGN_SUBMIT_MODES`**. Comment DB (D130 21/11) nói cột này mới là nguồn của popup "Hình thức trình ký" — **lệch với mã trong repo** [Unverified: bản đang chạy trên DEV có thể khác repo].
- Vì vậy script bật đổi **cả hai**: (1) `DOC_TYPE.SIGN_SUBMIT_MODES` `EXTERNAL` → `INTERNAL,EXTERNAL` (đúng định dạng ràng buộc CK_DOC_TYPE_4); (2) luật 10448 `["EXTERNAL"]` → `["REMOTE","EXTERNAL"]`. Chỉ đổi (1) thì [Inference] INTERNAL không hiện vì `compute()` chỉ thấy EXTERNAL.
- Hình thức ký trong hệ thống chọn **REMOTE** (SIGN_PDF ACTIVE=1; SIM tắt). [Unverified] Phê duyệt REMOTE có cần PIN/dịch vụ ký DEV phản hồi hay không — sẽ biết khi chạy E2E.

## 3. Script (đã chạy thử, KHÔNG --execute; chạy thử chưa kết nối DB)

| Tệp | Mã tệp (SHA-256 12 ký tự) | Ghi chú |
|---|---|---|
| `plans/T-393-e2e/d7-bat-internal.sql` | `7a48c6e7202b` | dry-run (`c_dry := 1`, ROLLBACK cuối khối) |
| `plans/T-393-e2e/run/d7-bat-internal-exec.sql` | `2f11ed2a1951` | **BẢN BẬT THẬT** (`c_dry := 0`) |
| `plans/T-393-e2e/d7-bat-internal-ROLLBACK.sql` | `dda4ae3e846c` | dry-run rollback |
| `plans/T-393-e2e/run/d7-bat-internal-ROLLBACK-exec.sql` | `ba91dd3f99c1` | **BẢN TẮT THẬT** (`c_dry := 0`) → về EXTERNAL |

Guard: bản bật chỉ UPDATE khi `SIGN_SUBMIT_MODES='EXTERNAL'` và `RULE_PARAM` đúng giá trị cũ; bản rollback chỉ UPDATE khi đang ở giá trị đã bật và còn UPDATED_BY của script bật, trả UPDATED_BY/AT về giá trị trước. Mỗi UPDATE kiểm `SQL%ROWCOUNT = 1`, khác 1 thì `RAISE_APPLICATION_ERROR` (-20701/-20702/-20711/-20712). Sau khi chạy thật mỗi bản: `PUT /category/api/doc-type/refresh-cache`.

## 4. E2E người lập tự Gửi duyệt + tự Phê duyệt (AC-2) — ĐẠT (11:10, 17/12/2026)

Môi trường: FE local :4400 + config-engine local :8104 (`BPM_SERVICE_URI=http://localhost:8086/api`) + bpm-service local :8086, DB DEV; đăng nhập `admin_dtnn` (CC-HN). Mở QUA MENU: Quản lý nhập hàng → Nhập hàng → Lương thực → Điều chuyển nội bộ → QĐ 1524/QĐ-CC-HN → cây → ⊕ "BB xác nhận KL CVHT". (FE/BE local đã bị tắt giữa chừng ~10:56, tôi dựng lại FE/config-engine/bpm-service.) Trước đó bấm Lưu ở QĐ 1311/QĐ-CC-HN bị BE chặn 400 "Đã có BBXNKL/0806/2026/CC-HN còn hiệu lực cho bộ này" — không tạo chứng từ.

Trước khi E2E (SELECT 10:3x): `DOC_TYPE 306.SIGN_SUBMIT_MODES = 'INTERNAL,EXTERNAL'`, `DOC_FIELD_RULE 10448.RULE_PARAM = {"approvalMethods":["REMOTE","EXTERNAL"]}`.

| Bước | Mã BBXNKL (id) | Trạng thái trước | Trạng thái sau | Response / bằng chứng | Ảnh |
|---|---|---|---|---|---|
| Tạo mới (Lưu) | BBXNKL/0807/2026/CC-HN (38248), createdBy admin_dtnn | (chưa có) | `DuThao` (DOM "Dự thảo") | POST /business-minutes/create → 200, `approvalStatus:"DuThao"`, crossRef DECISION 1525/QĐ-CC-HN | `d7-anh/d7-1-form-truoc-luu.png` |
| Gửi trình (người lập) | 38248 | Dự thảo; nút "Gửi trình", "Xem văn bản", "Xóa", "Chỉnh sửa" | popup "Hình thức trình ký" có **"Trình duyệt trong hệ thống"** + "Trình duyệt bên ngoài" (INTERNAL hiện); chọn trong hệ thống → popup "Người ký": "Quy trình chưa có bước ký" (`signer-plan` steps=[]) → Xác nhận | PUT /38248/signers → 200; PUT /38248/submit → 200 (15 s) | `d7-anh/d7-send-1-dialog.png`, `d7-send-3-sau-xac-nhan.png` |
| Phê duyệt (chính người lập) | 38248 | — | **`DaDuyet`**, `SIGN_SUBMIT_MODE='INTERNAL'`, `APPROVED_DATE=2026-12-17`, DOM "Đã duyệt", chỉ còn nút "Hủy văn bản" + "Xem văn bản" | PUT /submit response `approvalStatus:"DaDuyet"`; SELECT DOC_HEADER 38248: APPROVAL_STATUS=DaDuyet, SIGN_SUBMIT_MODE=INTERNAL, UPDATED_BY=admin_dtnn 11:10:01 | `d7-anh/d7-5-sau-gui-da-duyet.png` |

Kết luận AC-2: **ĐẠT** — khi INTERNAL bật, người lập tự Gửi trình và chứng từ sang Đã duyệt do chính người lập, không bị chặn bởi `creatorCannotDecide`/quyền khác.
Lưu ý quan trọng (cần BA/Dev biết): quy trình BPMN của BBXNKL không có bước ký (repo `NHAP_LTM_*.bpmn`: `BBXNKL_start → BBXNKL_endApproved`; `signer-plan.steps = []`) nên Gửi trình INTERNAL tự đi thẳng tới Đã duyệt trong MỘT thao tác — **không có thao tác "Phê duyệt" tách riêng** và không có dòng `DOC_SIGNATURE` (SELECT OWNER_TABLE='DOC_HEADER' AND OWNER_ID=38248 → 0 dòng). Chỉ kiểm hình thức ĐCNB; các hình thức khác dùng cùng khuôn BPMN [Inference]. Bên A chọn trên form là "CB Chi cục DTNN KV I" (không có tài khoản của tôi trùng tên trong danh sách Bên A; người lập thực tế là admin_dtnn) — [Unverified] luật R07 có ràng buộc "người lập = Bên A" trong mã hay không.
Chứng từ đang ở Đã duyệt (còn nút "Hủy văn bản"); không sửa dữ liệu có sẵn; mã ghi ở `tao-moi.tsv`.
## 5. Xác nhận về EXTERNAL (AC-3) — ĐẠT (SELECT 11:20, 17/12/2026, sau khi LEAD chạy `ba91dd3f99c1` + refresh-cache)

| Bảng | Khoá | Cột | Giá trị sau TẮT |
|---|---|---|---|
| DOC_TYPE | 306 (BBXNKL) | SIGN_SUBMIT_MODES | `EXTERNAL` |
| DOC_TYPE | 306 | UPDATED_BY / UPDATED_AT | `tuyenhd-signer-keep-own-261204` / 2026-12-04 09:13:00 (đã trả về đúng giá trị trước khi bật) |
| DOC_FIELD_RULE | 10448 | RULE_PARAM | `{"approvalMethods":["EXTERNAL"]}` |

(Lúc 11:16 vẫn `INTERNAL,EXTERNAL` — thời gian DEV ở chế độ INTERNAL: 10:28:11 → trước 11:20.)
Chứng từ tạo mới của D7: xem `tao-moi.tsv` (BBXNKL/0807/2026/CC-HN, id 38248, hiện `DaDuyet`, ký INTERNAL — giữ nguyên, không xoá).