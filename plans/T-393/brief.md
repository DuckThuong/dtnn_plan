# T-393 — brief cho việc con (trưởng nhóm SL-DEV-GROUP-2 viết, 16/12/2026)

Nhánh: `thuongtd6/feat/update-qlnh` (backend + fe-angular). Unit test module đổi phải xanh trước commit.
Nguồn: `plan and other/qlnh-16-12-2026/task-ton-dong-261216.md:112,124`; `bao-cao-tong-hop-261216.md:113,115`.

## Việc con 1 — D20 (= V84-Q15): QĐ kiểm kê cảnh báo lệch Loại KK ↔ căn cứ (AC-1, AC-3)

**Luật nghiệp vụ** (`docs/business/docs/nhap-hang/quan-ly-van-ban.md:184,247`, BA chốt vòng 76 R05 + BA-84 Q15):
QĐ kiểm kê định kỳ/đột xuất (Chi cục, `QDNH`, `DECISION_KIND = 'QĐ kiểm kê định kỳ/đột xuất'`):
- Ca lệch 1: **Số văn bản căn cứ TRỐNG** nhưng *Loại kiểm kê* = **Đột xuất** → cảnh báo.
- Ca lệch 2: **CÓ căn cứ** (QĐ kiểm kê từ Cục) nhưng *Loại kiểm kê* = **Định kỳ** → cảnh báo.
- Ca khớp (trống + Định kỳ; có căn cứ + Đột xuất) → KHÔNG cảnh báo. Chỉ đúng 2 ca này, không mở rộng.
- Cảnh báo **không chặn lưu**.

**Hiện trạng đã tra:**
- `QDNH.STOCKTAKE_KIND` = DOC_TYPE_FIELD 21131, đang có luật REQUIRED ERROR 13710 (APPLY_WHEN `DECISION_KIND IN (...)`).
- Luật mức WARN đã có tiền lệ trên DB (vd DOC_FIELD_RULE 10867, 12307 — COMPARE WARN).
- FE đã tự đánh giá luật WARN phía client và hiện toast/popup (`dynamic-document-workspace.component.ts` ~3673, ~4164 `showWarnings`/`warnConfirm`; spec mẫu `dynamic-document-workspace-warn-confirm.spec.ts`).
- BE: luật WARN chỉ `log.warn` (`service/validation/DocFieldValidationService.java:947`). `DocHeaderDto.warning` (READ_ONLY, `dto/DocHeaderDto.java:185`) đã có và FE đã toast `saved.warning` sau lưu (`dynamic-document-workspace.component.ts:16469`) ⇒ **KHÔNG đổi hợp đồng API**, tái dùng trường `warning`.

**Cần làm:**
1. Tra DB DEV (MCP oracle, chỉ đọc): FIELD_KEY ô *Số văn bản căn cứ* của QDNH, giá trị lưu của STOCKTAKE_KIND (mã hay nhãn "Định kỳ"/"Đột xuất"), cú pháp APPLY_WHEN BE + FE hỗ trợ (so rỗng `''`, AND).
2. Script `config-engine-service/src/main/resources/db/update-nhap-hang-261216-d20-qdkk-loai-kk-warn.sql` + `...-ROLLBACK.sql`: thêm 2 luật SEVERITY=WARN (hoặc 1 nếu biểu diễn gọn được) trên 21131, câu báo tiếng Việt rõ ràng. Theo mẫu script có **dry-run** của lô (vd `update-nhap-hang-261216-d12-pnk-bo-no-co.sql` + ROLLBACK) — mặc định dry-run ROLLBACK, idempotent, đếm SQL%ROWCOUNT. KHÔNG tự chạy thật lên DEV; ghi lệnh chạy vào bằng chứng, trưởng nhóm chạy.
3. BE: luật WARN vi phạm khi lưu ⇒ gom câu báo, trả qua `DocHeaderDto.warning` (nối với warning sẵn có nếu đã có, không ghi đè), vẫn lưu. Không đổi hành vi ERROR. Test BE: 2 ca lệch có warning + lưu được, 2 ca khớp không warning.
4. FE: kiểm luật mới được FE đánh giá đúng (APPLY_WHEN/REGEX…), viết spec 4 ca (2 lệch cảnh báo, 2 khớp không). Tránh hiện cảnh báo trùng 2 lần (client + server) — nếu trùng thì chọn 1 kênh, ghi lý do.
5. `./gradlew :config-engine-service:test` (ít nhất các test validation) + `npx ng test` spec liên quan xanh; commit (tiền tố `[T-393][D20/V84-Q15]`).

## Việc con 2 — D7 (= V84-Q13): test BE khoá luật 77 R07 BBXNKL (AC-2)

**Luật:** BB xác nhận KLCVHT (BBXNKL) giữ ký NGOÀI hệ thống (`SIGN_SUBMIT_MODES='EXTERNAL'`, ACTION_POLICY 10448, không bật `creatorCannotDecide`). Luật 77 R07 (`docs/business` klcvht:56): khi bật ký TRONG hệ thống (INTERNAL), **người lập = Bên A tự Gửi duyệt và tự Phê duyệt**.

**Cần làm:**
- Đọc `DocTypePolicyServiceImpl`, `approval/DocSignerPlanService`, `DocSignPermission` (nếu có) và test sẵn `DocCreatorSignerPolicyTest`, `DocTypePolicyServiceImplTest`.
- Viết test mới `config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/approval/DocBbxnklR07LockTest.java` khoá: (a) cấu hình BBXNKL như DEV (EXTERNAL) — hành vi hiện tại; (b) bật INTERNAL — người lập được Gửi + Phê duyệt chính chứng từ (không bị `creatorCannotDecide`/chặn khác). Xác minh mục [Unverified] "DocSignPermission có chặn cách khác không".
- **Chứng minh đỏ khi đảo luật**: tạm đảo (vd bật `creatorCannotDecide`, hoặc sửa điều kiện) → chạy test thấy ĐỎ → hoàn nguyên → XANH. Ghi log cả 2 lần vào bằng chứng. Không commit phần đảo.
- KHÔNG sửa cấu hình DEV, KHÔNG bật INTERNAL trên DEV (cần anh OK — để trưởng nhóm lo).
- Test module xanh; commit `[T-393][D7/V84-Q13]`.
