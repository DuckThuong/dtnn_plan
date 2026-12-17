PM-1947 — DEV 14/12: DỪNG trước khi ghi (không có chứng từ phù hợp để "Đổi người ký" sang tài khoản phòng đăng nhập được).
KHÔNG gửi request ghi nào (PUT signer-admin không được gọi). Chỉ GET + SELECT.

1) Quyền "Đổi người ký" (BE DocSignerAdminService.requireChangeable:243-253 — chỉ Quản trị kho gán ĐÚNG trên nút Chi cục của nhánh):
   SELECT SYNC_USER x WAREHOUSE_PERMISSION (KEYCLOAK_ID = USER_ID), tài khoản trong bi-mat.env:
   - admin_dtnn: CUC-TEST (DEPT, STATUS=1 — cấp Cục không tính); CC-HN (BRANCH) STATUS=0; DK-HN-01 STATUS=0; BCA/BCT STATUS=0
     => không Quản trị kho Chi cục nào. GET /business-minutes/37333/signer-admin/options -> 400 "Only a warehouse administrator of this
     branch ... or the person currently assigned to the pending level can change the signer" (probe-signer-admin-options-hn-admin.json:
     14 chứng từ CC-HN đều 400).
   - CC-KV2 (90070): luong_chicuc2, luong_khqlgdt_kv2, luong_ktbq_kv2, luong_kttc_kv2, luong_totruong. luong_cb_cc2 chỉ có ĐK6.KV2 (SITE) -> 400.
   - CC-KV3 (90055): luong_chicuc3, luong_kt_cc3, luong_ktbq_cc3, luong_qlh_cc3. thukho_kv3 chỉ SITE.

2) Chứng từ NHẬP Chờ duyệt thuộc cây kho CC-KV2 / CC-KV3 (DOC_HEADER_WAREHOUSE theo cây WAREHOUSE): chỉ 3, đều CC-KV2, đều do luong_chicuc2 tạo:
   37255 BKCH/0020/2026/CC-KV2 | bước BKCH_k0 NGƯỜI GIAO | đang giữ: truongdonvi        | task tạo 2026-12-07 09:24
   37139 BCKQ/0004/2026/CC-KV2 | bước BCKQ_k1 PHÓ CHI CỤC TRƯỞNG | đang giữ: luonght3_tckt | 2026-12-04 14:45
   37125 BKCH/0019/2026/CC-KV2 | bước BKCH_k0 NGƯỜI GIAO | đang giữ: ql1119lta.cbp      | 2026-12-04 14:11
   CC-KV3: 0 chứng từ Chờ duyệt.

3) GET signer-admin/options (tài khoản KV2 Quản trị kho, probe-signer-admin-options-kv2.json):
   37255: 296 người đổi sang được — KHÔNG có tài khoản nào trong bi-mat.env (admin_dtnn, luong_totruong, luong_chicuc2/3, luong_kttc_kv2,
          luong_khqlgdt_kv2, luong_ktbq_kv2, luong_cb_cc2, luong_kt_cc3, luong_qlh_cc3, luong_ktbq_cc3, thukho_kv3).
   37139: 1 ứng viên = chính người đang giữ (luonght3_tckt) -> đổi bị chặn "sameAsCurrent".
   37125: 0 ứng viên.

4) Phương án đọc-không-ghi thay thế: tìm task đang giao cho tài khoản phòng có thời điểm giao (ACT_HI_IDENTITYLINK assignee) muộn hơn hẳn
   giờ tạo task (ACT_RU_TASK.CREATE_TIME_) -> 11 task, tất cả của admin_dtnn, lệch ≤ 1 giây, chỉ 1 lần giao => không phân biệt được
   "giờ giao" với "giờ tạo". Không dùng làm bằng chứng được.

THIẾU (một trong các điều sau để kiểm tiếp):
   a) Một chứng từ NHẬP Chờ duyệt ở CC-KV2/CC-KV3 có bước đang chờ mà danh sách đổi sang chứa tài khoản phòng (vd LNK CC-KV2 đang ở
      bước Phòng TCKT/KH&QLHDT/KTBQ — ứng viên có thể là luong_kttc_kv2/luong_khqlgdt_kv2/luong_ktbq_kv2 [chưa kiểm chứng]) — phải tạo +
      gửi duyệt chứng từ mới, ngoài phạm vi được duyệt; hoặc
   b) Mật khẩu một tài khoản nằm trong 296 ứng viên của 37255 (đổi truongdonvi -> người đó rồi đổi lại truongdonvi); hoặc
   c) Bật lại quyền kho CC-HN cho admin_dtnn (WAREHOUSE_PERMISSION STATUS=0) — đổi cấu hình phân quyền, cần anh duyệt.
