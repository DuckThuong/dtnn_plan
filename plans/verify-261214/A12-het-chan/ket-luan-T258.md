# T-258 — A12 hết chân nội bộ LNK / BKPNK: tổng hợp (14/12/2026)

Chi tiết từng ca: LNK/ketqua.md (LINHDT103 giữ), BKPNK/ketqua.md. Tệp này chỉ tổng hợp + phần ca đối chứng LNK sau ROLLBACK + script dọn.

## Kết luận A12: ĐẠT (Gửi duyệt bị CHẶN, không chuyển thẳng Đã duyệt)
| AC | Ca | Kết quả | Bằng chứng |
|---|---|---|---|
| AC-1 | LNK 38024, cấp 1 Phòng TCKT hết người (tắt 3185) | ĐẠT — báo `Bước ký "Phòng TCKT" chưa có người giữ vai — không gửi duyệt được.`; không có POST/PUT submit; DOC_HEADER 38024 DuThao | LNK/run/s10-a12-chan-lnk-write/04-sau-tiep-tuc.png, network-api.json |
| AC-2 | BKPN 38022, Vũ Thư hết Trưởng điểm kho (tắt 3284) | ĐẠT — báo `Bước ký "TRƯỞNG ĐIỂM KHO" chưa có người giữ vai — không gửi duyệt được.`; 38022 DuThao | BKPNK/2-chan-het-chan-38022.png, LNK/run/s10-a12-chan-bkpnk-write/ |
| AC-3 | BKPN đối chứng 38021 | ĐẠT — save-and-submit 200 → ChoDuyet | BKPNK/doi-chung/ |
| AC-3 | LNK đối chứng 38024 (sau ROLLBACK c52a3366c5cd) | ĐẠT phần hộp Người ký (LEAD chốt 14/12) — sau ROLLBACK hộp Người ký có đủ Phòng TCKT + Thủ trưởng, không còn báo chặn. CHƯA bấm gửi thật (rào PUT signers của script + DEV lỗi SSO 400 auth/sso/login); 38024 giữ DuThao. Không chạy lại khi SSO còn hỏng | LNK/run/s10-a12-doichung-lnk-write/02-chon-nguoi-ky.png |

Cấp 2 (Thủ trưởng) của LNK không gỡ: có 2 người giữ (3188, 3289) — LEAD chốt chỉ thử cấp 1. Cấp 2 đi cùng nhánh code (:443), [Inference] hành vi giống cấp 1, chưa chạy thật.

Code: 
- code/backend/config-engine-service/src/main/java/vn/gov/gdsr/speccore/configengine/service/approval/DocSignerPlanService.java:426 (hasHolder), :432-436 (miễn vai không cần TK), :443-447 (throw signerNoHolder).
- code/backend/library/lib-approval/src/main/java/vn/gov/gdsr/speccore/approval/resolve/ApproverResolver.java:101 NO_ACCOUNT_SIGN_ROLES = {DELIVERER, RECEIVER, TEST_ORG_REP} — CHIEF_ACCOUNTANT / BRANCH_LEADER / SITE_HEAD không thuộc tập này ⇒ bị chặn.
- messages_vi.properties:465 `businessMinutes.submit.signerNoHolder`.
- Ghi chú: trên UI chặn ở FE (hộp "Người ký", dựa trên GET signer-plan), FE không gọi submit nên không thấy HTTP 400 BE; BE :443 là chốt chặn thứ hai (test DocSignerPlanSubmitGuardTest.java:111,115).

Báo cáo nào đúng (theo plans/ra-soat-docs-261214/tong-hop-3-phan.md:29,103-106): **P2 đúng** (II.0 #18: chân nội bộ bị chặn ở DocSignerPlanService.java:443-447). **P1 sai** ở R04 (A-H6 mục D cho rằng hết chân thì Đã duyệt theo ApprovalEngine.java:659-660) — trên DEV, Gửi duyệt bị chặn trước khi tới engine. Phần "câu báo" của P1 (R02 = M): DEV có câu báo `Bước ký "<bước>" chưa có người giữ vai — không gửi duyệt được.` (cả LNK và BKPNK); việc câu này có khớp chữ docs hay không thì tôi chưa đối chiếu.

## Ca đối chứng LNK 38024 (AC-3) — sau ROLLBACK c52a3366c5cd
- SELECT 14/12: WAREHOUSE_PERMISSION 3185 STATUS=1 (admin_dtnn, 2026-12-09 18:04:45); 3284 STATUS=1 (admin_dtnn, 2026-12-14 09:11:22) — cả hai đã trả nguyên trạng.
- Lần chạy 14:39 (run/s10-a12-doichung-lnk-write/): hộp "Người ký" đã có đủ: Phòng TCKT = Luong KẾ TOÁN, Thủ trưởng = Lương Thủ trưởng (02-chon-nguoi-ky.png) — tức không còn báo hết chân. Bấm Xác nhận thì FE gọi PUT /business-minutes/38024/signers, bị rào chặn của script (chưa cho phép) ⇒ không ghi gì; 38024 vẫn DuThao.
- Đã thêm khoá `signersPut` (PUT /\d+/signers) vào LNK/scripts/kv3-lib.js (chỉ là script test).
- Chạy lại 3 lần (14:4x) đều KHÔNG đăng nhập được: web DEV báo "Đăng nhập thất bại — Không lấy được phiên đăng nhập", GET /manager-service/cdtnn-manager/auth/sso/login trả HTTP 400. Lỗi môi trường DEV, chưa làm tiếp được.

## Script dọn (đã chạy thử bằng tools/dev-sql-runner/run-dev-sql.js, KHÔNG --execute; SELECT xác nhận điều kiện WHERE khớp)
| Thứ tự | Tệp (sql/) | Mã | ROLLBACK | Khớp hiện tại |
|---|---|---|---|---|
| 1 | don-lnk-a12-e2e-261214.sql (xoá mềm 38024) | fb19d42a7953 | don-lnk-a12-e2e-261214-ROLLBACK.sql 168588403d65 | 1 dòng |
| 2 | don-bkpn-a12-e2e-261214.sql (xoá mềm 38021, 38022) | 2df4d4492d61 | don-bkpn-a12-e2e-261214-ROLLBACK.sql 9a3d4814a867 | 2 dòng |
| 3 | hd-e2e-261214-a12-ROLLBACK.sql (xoá HĐ 9500000000002003 + 1 goods + 1 site) | ca73cdb85e09 | chạy lại hd-e2e-261214-a12.sql a10b880b15b1 | 1/1/1; DOC_HEADER.CONTRACT_NO tham chiếu = 0 |
- Lưu ý: nếu 38024 Gửi duyệt đối chứng thành công (ChoDuyet), xoá mềm vẫn hợp lệ (điều kiện <> 'DaDuyet') nhưng [Inference] có thể còn việc chờ duyệt treo trong hộp của người ký; nên Từ chối 38024 bằng UI trước khi dọn.
