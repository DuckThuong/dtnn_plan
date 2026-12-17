# T-259 — A12 LNK hết người ký nội bộ: ĐANG CHỜ LEAD gỡ vai (vòng 2/3, 14/12/2026)

DEV http://10.15.24.72:8095, luong_chicuc3 (Chi cục KV3). Không SIT.

## Đã có
- HĐ test E2E-261214-396A12/HĐMB: SYNC_CONTRACT 9500000000002003 (SELECT xác nhận, CREATED_BY e2e-261214). Script hd-e2e-261214-a12.sql mã a10b880b15b1 đã chạy 13:57:57; ROLLBACK mã ca73cdb85e09. tao-moi.tsv dòng 23 đã ghi id dự kiến 9500000000002003 + cập nhật "đã chạy"; dòng 33 là bản ghi chạy thật.
- LNK 38024 LNK/0017/2026/CC-KV3 (nhánh 38008:90055, DuThao, STATUS=1) — dùng chung cho ca hết chân và ca đối chứng. Ảnh: run/s10-a12-lnk2-write/03-sau-luu.png.

## Kế hoạch ký của LNK 38024 (chạy thử dry, không ghi — run/s10-lnk-dry/)
Gửi duyệt → Trình duyệt trong hệ thống → Xác nhận → hộp "Người ký":
1. Người viết = luong_chicuc3 (cố định)
2. **Phòng TCKT (cấp 1)** = Luong KẾ TOÁN (luong_kt_cc3, CHIEF_ACCOUNTANT)
3. **Thủ trưởng (cấp 2)** = Lương Thủ trưởng (luong_thutruong, BRANCH_LEADER)
Ảnh: run/s10-lnk-dry/03-chon-nguoi-ky.png. Đây cũng là bằng chứng "đủ người ký → đi tiếp được tới hộp chọn người ký" của ca đối chứng (AC-3, phần đến hộp; Gửi duyệt thật làm ở bước sau).

## Chọn cách gỡ cấp 1
SELECT (14/12): trong phạm vi 90055/90056 chỉ có 1 người mang CHIEF_ACCOUNTANT = luong_kt_cc3, WAREHOUSE_PERMISSION 3185 (kho 90055, STATUS=1, UPDATED_BY admin_dtnn 2026-12-09 18:04:45). (Cấp 2 có 2 người — luong_thutruong 3188 và Phó luonght3_tckt 3289 — nên không dùng cấp 2.)
- Gỡ (LEAD chốt 14/12, CHỈ dùng bộ này): plans/verify-261214/sql/a12-tat-ktt-kv3-261214.sql — mã **543b2025f6fd** (1 UPDATE 3185 STATUS 1→0, UPDATED_BY E2E-261214-a12). Thứ tự: chạy TRƯỚC khi Gửi duyệt 38024 (ghi chú "chỉ chạy sau LNK-DC" trong tệp không còn áp dụng, giữ nguyên tệp để mã không đổi — xem tao-moi.tsv dòng 27).
- ROLLBACK: plans/verify-261214/sql/a12-tat-ktt-kv3-261214-ROLLBACK.sql — mã **c52a3366c5cd**.
- BỎ — không chạy: sql/a12-go-ketoan-cc3-261214.sql (cd1b8465c61f) và -ROLLBACK (ff0bd2163765); đã ghi dòng BỎ ở đầu tệp và tao-moi.tsv dòng 36.
- [Inference] Sau khi gỡ, bước Phòng TCKT sẽ báo "Chưa tìm được người ký theo vai" và bị chặn như BKPNK (businessMinutes.submit.signerNoHolder); cần chạy UI để xác nhận.

## Dọn (AC-5)
- sql/don-lnk-a12-e2e-261214.sql mã fb19d42a7953 (xoá mềm 38024; cho phép khi chưa DaDuyet, nên dọn được cả khi ca đối chứng đã ChoDuyet), ROLLBACK 168588403d65. Chạy thử, KHÔNG --execute.
- sql/hd-e2e-261214-a12-ROLLBACK.sql mã ca73cdb85e09 chạy SAU khi dọn LNK.
- tao-moi.tsv đã có 3185 (dòng cuối), 38024, HĐ 9500000000002003.

## Ca hết chân AC-1: BỊ CHẶN (14/12/2026 ~14:34, sau khi LEAD chạy 543b2025f6fd lúc ~14:33; 3185 STATUS=0)
- Script: scripts/kv3-a12-lnk-38024.js tag a12-chan-lnk, mode write, chỉ cho phép submit/submitPut/saveSubmit/update. Kết quả: run/s10-a12-chan-lnk-write/.
- Luồng UI luong_chicuc3: LNK 38024 → Gửi duyệt → "Trình duyệt trong hệ thống" → Xác nhận → hộp "Người ký": bước 2 Phòng TCKT = "Chọn người ký / Chưa có tài khoản ký khả dụng trong phòng ban của bước này."; bước 3 Thủ trưởng vẫn = Lương Thủ trưởng.
- Bấm Xác nhận → vẫn ở hộp, báo đỏ: `Bước ký "Phòng TCKT" chưa có người giữ vai — không gửi duyệt được.` (cùng nội dung khoá businessMinutes.submit.signerNoHolder, messages_vi.properties:465). Không ra hộp PIN.
- Mạng (network-api.json): chỉ GET .../38024/submit-channel, approval-methods?id=38024, .../38024/signer-plan (200) ×2; log.json passedWrites rỗng, strictBlocked rỗng ⇒ KHÔNG có POST/PUT submit/save-and-submit nào. [Inference] Chặn ở FE dựa trên signer-plan, giống ca BKPNK; không có HTTP 400 BE để ghi.
- SELECT DOC_HEADER 38024 (14:34:32 giờ DB): LNK/0017/2026/CC-KV3, APPROVAL_STATUS=DuThao, STATUS=1, BRANCH_KEY 38008:90055, UPDATED_AT/BY null.
- Ảnh: run/s10-a12-chan-lnk-write/02-sau-bam-gui.png, 03-chon-nguoi-ky.png, 04-sau-tiep-tuc.png (thông báo chặn), 05-cuoi.png.
- Kết luận AC-1 (cấp 1 Phòng TCKT): ĐẠT. Đã nhắn LEAD "xong LNK hết chân" để chạy ROLLBACK c52a3366c5cd.

## Còn làm
1. XONG (AC-1, mục "Ca hết chân AC-1" ở trên).
2. XONG: ROLLBACK c52a3366c5cd đã chạy — SELECT 14:38:38 giờ DB: WAREHOUSE_PERMISSION 3185 STATUS=1, UPDATED_BY admin_dtnn, UPDATED_AT 2026-12-09 18:04:45 (về đúng giá trị gốc).
3. CHẤP NHẬN THEO (2) (LEAD chốt cho T-258), CHƯA GỬI THẬT vì SSO DEV lỗi (400 auth/sso/login): AC-3 được chấp nhận bằng ca đối chứng BKPNK 38021 (ChoDuyet) + LNK 38024 sau ROLLBACK 3185 (STATUS=1) — hộp "Người ký" đủ Phòng TCKT + Thủ trưởng: run/s10-a12-doichung-lnk-write/02-chon-nguoi-ky.png (có thêm chon-nguoi-ky.txt, 03-pin.png). 38024 giữ DuThao. Chỉ chạy lại gửi thật khi LEAD báo đăng nhập được. Lịch sử: đã thử chạy 2 lần (14:4x) bằng kv3-a12-lnk-38024.js, cả 2 lỗi ở bước đăng nhập (không thấy ô username, `locator.fill Timeout 30000ms`), chưa tới bước Gửi duyệt; DEV web http://10.15.24.72:8095 vẫn trả 200 nên [Inference] trang đăng nhập SSO có thay đổi/không tới được từ máy này. Không ghi gì lên DB. Cần chạy lại khi đăng nhập được: steps btn:Gửi duyệt → node:Trình duyệt trong hệ thống → ok:Xác nhận → ok:Tiếp tục → fill PIN → ok:Ký số và gửi duyệt (mẫu run/s10-doichung4-write/log.json).
4. LEAD dọn: fb19d42a7953 → ca73cdb85e09.
