PM-1947 lần 3 (14/12 ~10:30) — DỪNG trước khi ghi. KHÔNG gửi PUT signer-admin nào (probe/log.json: allowed=[], strictBlocked=[]).

Đã làm (chỉ GET + SELECT, admin_dtnn nay là Quản trị kho CC-HN):
1) GET /business-minutes/{id}/signer-admin/options cho ~140 chứng từ CC-HN Chờ duyệt (LNK, PNK, BKCH, BBBGK, BCKQ, BBGN, BBDC, BKPN,
   BCKK_DXXL; QLCL BBBGHSO/PKTCL/BBLM/BBBGM/PKNCL… trả 400 "Document not found" qua endpoint này) — probe-signer-admin-options-*.json.
   - Chỉ 1 chứng từ có admin_dtnn trong ứng viên: 19273 BKCH/0556/2026/CC-HN (NHAP_DCNB, MUOI, người tạo admin_dtnn 17/11),
     bước BKCH_k1 "GIÁM SÁT", đang giữ thukho_luong (task 5e094c14-e24e-11f1-9491-0242ac14000d, tạo/giao 2026-11-17 13:16:03.8),
     297 ứng viên, admin_dtnn CÓ, thukho_luong KHÔNG (currentIn=false).
   - Không chứng từ nào có tài khoản khác trong bi-mat.env làm ứng viên (knownIn rỗng).
2) Popup Đổi người ký của 19273 mở được, chọn được "(admin_dtnn)" (probe/2-popup-da-chon.png) — KHÔNG bấm Xác nhận.

Lý do dừng: đổi sang admin_dtnn rồi KHÔNG đổi lại được về thukho_luong.
   - Ứng viên = plan.editors lọc theo vai/người mặc định (lib-approval SignerReassignService.adminContextFor:304-325; "người đang ký hiện
     tại vẫn nằm trong danh sách" chỉ khi họ có trong plan.editors). thukho_luong đang giữ bước mà không có trong danh sách ⇒ không thuộc
     plan.editors (hoặc bị loại vì giữ chân khác) — điều kiện này không đổi sau khi chuyển bước sang admin.
   - adminReassign:175-178 từ chối người ngoài danh sách (rejectTarget) ⇒ PUT đổi lại sẽ 400, bước kẹt ở admin_dtnn; DB chỉ hoàn nguyên được
     bằng SQL ghi (ACT_RU_TASK/ACT_HI_*, dòng MANUAL của overrideDao) — ngoài phạm vi được phép.
   [Suy luận từ mã + kết quả options; chưa thử ghi để xác nhận.]

Trạng thái trước (SELECT 10:27) để đối chiếu nếu LEAD quyết làm tiếp:
   DOC_ATTR 418212 SUPERVISOR_USER=thukho_luong (UPDATED_* null); DOC_HEADER 19273 ChoDuyet, UPDATED thuong_test 2026-11-17 13:16:03;
   ACT_RU_TASK 5e094c14… assignee thukho_luong REV_ 2, CLAIM_TIME 13:16:03.899; ACT_HI_IDENTITYLINK 5e164465… (assignee thukho_luong
   13:16:03.904), 5e16e0a6… (participant); DOC_SIGNATURE 12736 (BKCH_k0 SIGNED); DOCUMENT_LINK 7601 (GENERATED 8003), 19341 (CURRENT 20037).
   my-work/summary của admin trước: pendingCount 11, không có 19273 (probe/api-my-work-truoc.json).

Cần LEAD/anh chọn một:
   a) Cho phép đổi 19273 sang admin_dtnn KHÔNG đổi lại qua giao diện; hoàn nguyên bằng script SQL (task assignee + identitylink + dòng
      MANUAL) do LEAD viết; hoặc đổi tiếp từ admin sang một người khác trong 297 ứng viên rồi để vậy.
   b) Cấp mật khẩu một tài khoản role-holder có trong ứng viên của chứng từ mà người đang giữ CÓ trong ứng viên (vd LNK_k2 CC-HN: 36 ứng
      viên gồm demo.ketoan.hn/luonght3 — 12974, 12956, 12905…): đổi demo.ketoan.hn → tài khoản đó, xem Việc của tôi của tài khoản đó, đổi lại.
