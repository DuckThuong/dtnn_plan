# T-260 — A12 BKPNK: ca đối chiếu (AC-3) XONG; ca hết chân (AC-2) CHỜ LEAD gỡ vai

DEV web http://10.15.24.72:8095, luong_chicuc3 (Chi cục KV3). Không SIT.

## Bước 1 — SELECT xác nhận (chỉ đọc, 14/12/2026)
- Điểm kho Vũ Thư = WAREHOUSE 90056 (SITE, cha 90055 CC-KV3). Có PNK Đã duyệt ở Vũ Thư (PNK/0008, /0014 nhánh 37570; /0015 nhánh 37875).
- Theo luật HOLDERS (leo tới Chi cục, SITE_HEAD, STATUS=1, CAN_VIEW=1): kho 90056 chỉ có DUY NHẤT thuong_test, WAREHOUSE_PERMISSION 3284 (STATUS=1, CAN_VIEW=1, UPDATED_BY=admin_dtnn, UPDATED_AT 2026-12-14 09:11:22). Không ai khác giữ vai ở 90055/tầng giữa.
- luong_chicuc3 có quyền kho 3187 @ 90055 (STATUS=1, CAN_VIEW=1).

## Bước 2 — Ca đối chiếu AC-3 (trước khi gỡ): ĐI ĐƯỢC
- Cây 390/QĐ-CDTNN → 15/QĐ-CC-KV3 (nhánh 37570:90055, VT ĐCNB): Thêm mới BKPN (tự nạp HĐ TEST_390-QĐ-CDTNN/HĐVC, Điểm kho Vũ Thư, Máy phát điện 30kVA) → Lưu và gửi duyệt → Trình duyệt trong hệ thống → hộp "Chọn người ký" có TRƯỞNG ĐIỂM KHO = "Thưởng Trưởng điểm kho (Điểm kho Vũ Thư)" → Tiếp tục → PIN → toast "Gửi duyệt thành công."
- API: POST /config-engine/api/business-minutes/save-and-submit → 200 (BKPNK/doi-chung/response-gui-duyet-doi-chung.json).
- DB: DOC_HEADER 38021 BKPN/0003/2026/CC-KV3, APPROVAL_STATUS=ChoDuyet, BRANCH_KEY 37570:90055, CREATED_BY luong_chicuc3.
- Ảnh: BKPNK/doi-chung/02-form.png, 03-chon-nguoi-ky.png, 04-sau-gui.png.
- Phát sinh: thử đầu ở nhánh 37875 bị BE chặn "Hợp đồng × điểm kho × tên hàng này đã có Bảng kê phiếu nhập kho còn hiệu lực" (BKPN/0002 Đã duyệt), không tạo bản ghi (0-thu-trung-to-hop-bi-chan-BKPN0002.png). Mỗi tổ hợp chỉ 1 BKPN còn hiệu lực ⇒ thuong_test Từ chối 38021 (PUT 38021/reject 200 → TuChoi; ảnh 02-sau-tu-choi.png) để lập lại BKPN thứ 2 ở ca hết chân.

## Bước 3 — Script (chạy thử, KHÔNG --execute); LEAD chạy
- ../sql/a12-go-truong-dk-vu-thu-261214.sql — mã fdd4965e8063 — 1 UPDATE (3284 + USER_ID + kho 90056 + STATUS=1 + UPDATED_BY=admin_dtnn); SELECT kiểm đúng 1 dòng khớp.
- ../sql/a12-go-truong-dk-vu-thu-261214-ROLLBACK.sql — mã 6c191895e26a — trả STATUS=1, admin_dtnn, 2026-12-14 09:11:22; khớp 1 dòng sau khi gỡ.

## Bước 4 — CHƯA làm (chờ LEAD báo đã gỡ)
Lập BKPN thứ 2 (cùng tổ hợp, 38021 đã TuChoi) → Gửi duyệt → chụp thông báo chặn, ghi response API + SELECT APPROVAL_STATUS (AC-2) → báo LEAD chạy ROLLBACK → SELECT xác nhận trả vai.

## Bước 4a — BKPN #2 đã LƯU Dự thảo (chưa gửi duyệt) — 14/12/2026
- UI luong_chicuc3, nhánh 37570:90055 → Thêm mới BKPN → Lưu: POST create 200, toast "Lưu chứng từ thành công.", DOC_HEADER 38022 BKPN/0004/2026/CC-KV3, DuThao, STATUS=1 (SELECT). Ảnh: ../LNK/run/s10-chan2-write/02-form.png, 03-sau-luu.png.
- Form tự nạp cả 2 PNK Đã duyệt (PNK/0008 và PNK/0014) theo HĐ×kho×hàng, không có ô chọn PNK riêng và không có ô Trích yếu ⇒ không đặt được "E2E-261214-A12-*"; nhận diện bằng CREATED_BY luong_chicuc3 + BRANCH_KEY 37570:90055 + số BKPN.
- 38021 (ca đối chứng) đang TuChoi; 38022 là BKPN duy nhất còn hiệu lực của tổ hợp.
- Dọn: sql/don-bkpn-a12-e2e-261214.sql mã 2df4d4492d61 (xoá mềm 38021+38022); ROLLBACK sql/don-bkpn-a12-e2e-261214-ROLLBACK.sql mã 9a3d4814a867. Đã chạy thử, KHÔNG --execute.
- Ghi chú: dòng chú thích trong 2 tệp gỡ vai ghi tên 'a12-tat-truong-…' khác tên tệp thật 'a12-go-truong-…'; không sửa tệp (đổi mã).
- Quyền kho 3279 (user 1525fd60…) ở kho 90056 cũng hiệu lực nhưng KHÔNG giữ vai Trưởng điểm kho (SITE_HEAD) ⇒ sau khi gỡ 3284, Vũ Thư hết người ký.

## Bước 4b — Code chặn dự kiến (AC-4, tra tĩnh, chưa chạy gỡ vai)
- code/backend/config-engine-service/src/main/java/vn/gov/gdsr/speccore/configengine/service/approval/DocSignerPlanService.java:425-452 (hàm kiểm cổng Gửi duyệt):
  - :426 `hasHolder = step.error()==null && !step.defaultCandidates().isEmpty()`.
  - :432-436 bỏ qua (cho gửi) nếu `!hasHolder && ApproverResolver.allowsNoAccount(step.signRole())`.
  - :437-442 bỏ qua nếu `hasHolder && isOutsiderRole(...)`.
  - :443-447 `if (!hasHolder) throw new ValidationException(messageHelper.getMessage("businessMinutes.submit.signerNoHolder", step.stepName()))` — đây là đoạn chặn dự kiến cho BKPNK khi Vũ Thư hết Trưởng điểm kho.
- code/backend/library/lib-approval/src/main/java/vn/gov/gdsr/speccore/approval/resolve/ApproverResolver.java:101 `NO_ACCOUNT_SIGN_ROLES = {DELIVERER, RECEIVER, TEST_ORG_REP}` — SITE_HEAD (Trưởng điểm kho) KHÔNG thuộc tập này ⇒ không được miễn, rơi vào nhánh :443 và bị chặn.
- Mã thông báo `businessMinutes.submit.signerNoHolder`: config-engine-service/src/main/resources/messages/messages.properties:452 (EN: Signing step "{0}" has no role holder - cannot submit for approval.) và messages_vi.properties:465 (VI: Bước ký "{0}" chưa có người giữ vai — không gửi duyệt được.).
- Test sẵn có: config-engine-service/src/test/java/.../approval/DocSignerPlanSubmitGuardTest.java:111,115 (kỳ vọng đúng mã này).
- Kỳ vọng AC-2: 38022 Gửi duyệt → HTTP 400, thông báo chứa bước "Trưởng điểm kho"; APPROVAL_STATUS vẫn DuThao.
- Trạng thái: chờ LEAD chạy fdd4965e8063; 38022 giữ Dự thảo, chưa Gửi duyệt; chưa nộp T-260.

## Bước 5 — Ca hết chân AC-2: BỊ CHẶN (14/12/2026, khoảng 14:00, sau khi LEAD chạy fdd4965e8063 lúc khoảng 13:59)
- Script: ../LNK/scripts/kv3-a12-bkpn-38022.js (luong_chicuc3, mở 38022 view). Chạy với quyền ghi submit/saveSubmit/update.
- Luồng UI: Gửi duyệt → "Trình duyệt trong hệ thống" → Xác nhận → hộp "Chọn người ký các cấp duyệt": bước 2 TRƯỞNG ĐIỂM KHO = "Chọn người ký / Chưa tìm được người ký theo vai — cần chọn" → bấm Tiếp tục → thông báo đỏ: `Bước ký "TRƯỞNG ĐIỂM KHO" chưa có người giữ vai — không gửi duyệt được.` → không ra hộp PIN.
- Mạng: chỉ có GET /config-engine/api/business-minutes/38022/signer-plan (200) ×2; KHÔNG có POST/PUT submit hay save-and-submit nào (log.json passedWrites rỗng, strictBlocked rỗng). [Inference] Chặn diễn ra ở FE dựa trên signer-plan, nội dung thông báo trùng khoá BE `businessMinutes.submit.signerNoHolder` (messages_vi.properties:465); chưa thấy trực tiếp response 400 từ BE submit vì FE không gọi tới.
- SELECT DOC_HEADER (sau khi bấm): 38022 BKPN/0004/2026/CC-KV3 APPROVAL_STATUS=DuThao, STATUS=1, UPDATED_AT null; 38021 TuChoi.
- Ảnh: ../LNK/run/s10-a12-chan-bkpnk-write/02-sau-bam-gui.png, 03-chon-nguoi-ky.png, 04-sau-tiep-tuc.png (thông báo chặn), zz-loi.png (dừng vì không có nút Ký số — đúng kỳ vọng). Mạng: network-api.json.
- Đã nhắn LEAD "xong BKPNK" để chạy ROLLBACK 6c191895e26a. Chưa SELECT xác nhận 3284 trở lại STATUS=1.

## Bước 5 — Ca hết chân AC-2: BỊ CHẶN (14/12/2026 ~14:05, sau khi LEAD chạy fdd4965e8063; 3284 STATUS=0, UPDATED_BY E2E-261214-a12)
- UI luong_chicuc3, BKPN 38022 (BKPN/0004/2026/CC-KV3, Dự thảo) → Gửi duyệt → Trình duyệt trong hệ thống → Xác nhận → hộp "Chọn người ký các cấp duyệt": bước 2 TRƯỞNG ĐIỂM KHO không có người, ô chọn trống, dòng "Chưa tìm được người ký theo vai — cần chọn".
- Bấm Tiếp tục → vẫn ở hộp, báo đỏ: Bước ký "TRƯỞNG ĐIỂM KHO" chưa có người giữ vai — không gửi duyệt được. (đúng mã businessMinutes.submit.signerNoHolder, messages_vi.properties:465)
- Mạng: chỉ có GET .../38022/signer-plan (200); KHÔNG có POST save-and-submit/submit nào ⇒ chặn ở bước kiểm kế hoạch ký. Chặn nằm ở hộp chọn người ký (FE gọi signer-plan, thông báo cùng mã BE); không bắn tới BE nên không có HTTP 400 để ghi.
- SELECT sau đó: DOC_HEADER 38022 APPROVAL_STATUS=DuThao (không thành DaDuyet/ChoDuyet), STATUS=1; 38021 TuChoi.
- Ảnh: BKPNK/2-chan-het-chan-38022.png. Đã bấm Hủy đóng hộp.
- Kết luận AC-2: ĐẠT (Gửi duyệt BKPNK hết Trưởng điểm kho bị chặn kèm thông báo). AC-3 đã ĐẠT ở Bước 2. AC-5: dòng 3284, 38021, 38022 đã có trong tao-moi.tsv; script dọn don-bkpn-a12-e2e-261214.sql (2df4d4492d61 / ROLLBACK 9a3d4814a867) đã chạy thử.
- VIỆC LEAD: chạy NGAY ROLLBACK a12-go-truong-dk-vu-thu-261214-ROLLBACK.sql mã 6c191895e26a (trả 3284 STATUS=1); dọn BKPN 38021+38022 sau khi cả A12 xong.
