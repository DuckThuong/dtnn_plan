# E2E-261211 nhóm C — PM-1991 + PM-1239 trên FE local (11/12/2026)

FE local `http://localhost:4400` (`npm run start:dtnn`, code nhánh thuongtd6/feat/update-qlnh, proxy BE DEV). **Chỉ xem, không ghi DEV** (Playwright `page.route` chặn POST/PUT/DELETE/PATCH ghi; chỉ bị chặn `row-flags`, `ref-links`, `field-options/batch` ⇒ toast "0 Unknown Error" trong một số ảnh là do chặn, không phải lỗi DEV). Không bấm Xóa/Sửa/Gửi. Mật khẩu đọc từ bi-mat.env trong bộ nhớ, không ghi ra tệp, không chụp trang đăng nhập. Không commit, không đổi Jira, không sửa code.
Đối chiếu: `plans/PM-1991-v2/PM-1991.md` (v2 đã duyệt) và `plans/PM-verify-DEV-1991-1239-1602/PM-1239-PM-1602.md` (mục 1, 5.1).

## Kết luận: PM-1991 **Đạt** · PM-1239 **Đạt** — cả hai khớp kết luận verify DEV trước

## PM-1991 — node "BB giao nhận" (tài khoản admin)
Chip Loại hàng/Hình thức đọc từ DOM khớp tên ảnh (`scan-*.json`: `chipActive`).
| Luồng | QĐ/CV (cây) | Ảnh | BBGN | Khớp DEV v2 |
|---|---|---|---|---|
| LT · Nhập theo kế hoạch | 144/CV-DTNN | anh/tree-LT-NHAP_DTHAU-0.png | Có | ✔ (v2: tree-LT-NHAP_DTHAU-0) |
| LT · Nhập theo kế hoạch | 17/QĐ-CC-HN | anh/tree-LT-NHAP_DTHAU-1.png | Có | ✔ |
| LT · Điều chuyển nội bộ | 389/QĐ-CDTNN (gốc ĐCGCC) | anh/tree-LT-NHAP_DCNB-0.png | Có | ✔ (v2: -0 = 389) |
| LT · Điều chuyển nội bộ | 1489/QĐ-CC-HN (Hoàn thành) | anh/tree-LT-NHAP_DCNB-1.png | Có | ✔ (v2: -1 = 1489) |
| Muối · Nhập theo kế hoạch | 05/CV-DTNN | anh/tree-MUOI-NHAP_DTHAU-0.png | Có | ✔ |
| Muối · Nhập theo kế hoạch | 23/CV-DTNN | anh/tree-MUOI-NHAP_DTHAU-1.png | Có | ✔ |
Tab con "BB giao nhận" ở Tổng kết nhập hàng: anh/tk-LT-NHAP_DTHAU.png, tk-LT-NHAP_DCNB.png, tk-MUOI-NHAP_DTHAU.png.
Vị trí: sau "KNCL sau khi nhập kho" (nhóm KT3), trước "BB đối chiếu". LT·ĐCNB 1489 hiển thị: 7 KNCL, 8 BB giao nhận, 9 KNCL (lần 2), 10 BB đối chiếu. Lưu ý đã nêu ở v2 mục 3.1: LT hiện "KNCL sau khi nhập kho" 2 lần (nút 2 = grp_KTCL_SAU2 độ kín trùng nhãn), Muối 1 lần — vẫn đúng trên local (ngoài phạm vi PM-1991, báo BA/SA).

## PM-1239 — TBGH nhánh đã Kết thúc chỉ Xem/Xóa (tài khoản luong_chicuc3, Chi cục KV3)
Nhánh dùng: QĐNH **03/QĐ-CC-KV3 (id 37342)**, Muối·ĐCNB — nhánh có sẵn như T-200 (không dùng nhánh E2E-261211-B của nhóm B).
SELECT đối chiếu (DEV, chỉ đọc, 11/12/2026):
- DOC_HEADER 37342: QDNH, DaDuyet, `COMPLETED_AT = 2026-12-10 13:29:31`; DOC_ATTR `EXEC_FINISHED_AT = 2026-12-10T13:29:31.88` ⇒ nhánh đã Kết thúc. Cây hiện "13 Kết thúc nhập hàng — Hoàn thành".
- TBNH của nhánh (BRANCH_KEY trùng 37342): 37350 TB-01, 37380 TB-02, 37381 TB-03, 37429 TB-04, 37465 TB-05, 37468 TB-06, 37474 TB-07 (đã gửi), 37471 Dự thảo (`DT-baf851…`, APPROVAL_STATUS=DuThao, updated 09/12 14:59). Cột APPROVAL_STATUS của các bản "Đã gửi" vẫn là DuThao ở DB (trạng thái "Đã gửi" nằm chỗ khác) — không ảnh hưởng kết luận.
- Không có bản ghi nào do phiên này tạo/sửa.

Quan sát trên FE local:
1. Danh sách TBGH (Muối·ĐCNB › Quản lý nhập hàng › Thông báo giao hàng) — anh/pm1239-7-danh-sach-tbgh.png: 7 bản đã gửi (TB-01…TB-07) chỉ có biểu tượng **Xem** (pi-eye); bản Dự thảo (dòng 2, "—", nội dung "ưdfwefsa" = 37471) có **Xem + Xóa** (pi-eye, pi-trash). Không có Sửa/Gửi.
2. Cây nhánh đã Kết thúc — anh/pm1239-1-…, pm1239-2-…, pm1239-4-cay-tbgh-du-thao.png: TBGH 3.1–3.6, 3.8 "Đã gửi", 3.7 "Dự thảo".
3. Chuột phải node 3.7 (TBGH Dự thảo) — anh/pm1239-5-chuot-phai-tbgh-du-thao.png: **không mở menu nào** (không mục Sửa/Gửi/ghi).
4. Chi tiết TBNH 37471 (click node 3.7, mode=view) — anh/pm1239-6-chi-tiet-tbgh-du-thao.png: nút hiển thị duy nhất **Xóa**; không Sửa/Lưu nháp/Gửi thông báo. Không bấm Xóa.
So với DEV trước (PM-1239-PM-1602.md mục 1.2 + 5.1): khớp hoàn toàn (37471 chỉ Xóa; danh sách đã gửi chỉ Xem, Dự thảo Xem+Xóa; chuột phải cây không menu).
Chưa kiểm: bấm Xóa thật; chặn API ghi vẫn dựa `DocBranchActionGuardTest` (commit 716953aa3). Ảnh pm1239-3, pm1239-cay-qd03-kv3 là ảnh trung gian.

## Ghi chú vận hành
- Server :4400 tôi tự bật nhiều lần; lần cuối chỉ dừng đúng PID mình bật. Lần trước tôi đã dừng tiến trình đang nghe :4400 sau khi xong, có thể là server của người khác (T-219) nếu họ đã chạy song song — nếu T-219 mất kết nối giữa chừng, đó là nguyên nhân khả dĩ; log server cũ có dòng `^C` do một tiến trình khác dừng trước đó.
- Script: lib.cjs, scan.cjs, pm1239a–d.cjs, scan-*.json trong cùng thư mục / `plans/T-220-fe-local/`.

