# E2E-261211 nhóm C — BÁO CÁO (T-214)

FE local `http://localhost:4400` (code nhánh `thuongtd6/feat/update-qlnh`, có commit 4a77aa12 sửa PM-2004), BE DEV. Không commit, không đổi Jira, không sửa code, không mật khẩu trong bằng chứng.

| PM | Nội dung | Kết luận | Bằng chứng |
|---|---|---|---|
| PM-1991 | Node "BB giao nhận" trên cây, 3 luồng LT/Muối | **Đạt** — khớp verify DEV v2 | `PM-1991-PM-1239/KET-QUA.md` mục PM-1991, ảnh `PM-1991-PM-1239/anh/tree-*.png`, `tk-*.png` |
| PM-1239 | TBGH nhánh đã Kết thúc chỉ Xem/Xóa | **Đạt** — khớp verify DEV (PM-1239-PM-1602.md mục 1.2, 5.1) | `PM-1991-PM-1239/KET-QUA.md` mục PM-1239, ảnh `PM-1991-PM-1239/anh/pm1239-*.png` |
| PM-1995 | BBXNKLCVHT — chức vụ Bên A theo họ tên | **KHÔNG ĐẠT khi sửa bản đã lưu** (lập mới đạt) — FE gửi đúng, BE không lưu Chức vụ mới; tái hiện 2 lần (37750, 37760) (mục 3) | `anh/pm1995-*.png`, `../nhom-C3/anh/c3a-*.png`, SELECT mục 3 |
| PM-2004 | Tải file đúng đuôi, SHA-256 | **Đạt** (.png/.pdf/.docx đúng đuôi, SHA-256 khớp tệp gốc — 2 lượt độc lập T-223 và T-219) | mục 4, `../nhom-C2/`, `../nhom-C3/` |

## 1. PM-1991 — node "BB giao nhận" (tài khoản admin, chỉ xem)
| Luồng | QĐ/CV | Ảnh | BBGN |
|---|---|---|---|
| LT · Nhập theo kế hoạch | 144/CV-DTNN | anh/tree-LT-NHAP_DTHAU-0.png | Có |
| LT · Nhập theo kế hoạch | 17/QĐ-CC-HN | anh/tree-LT-NHAP_DTHAU-1.png | Có |
| LT · Điều chuyển nội bộ | 389/QĐ-CDTNN | anh/tree-LT-NHAP_DCNB-0.png | Có |
| LT · Điều chuyển nội bộ | 1489/QĐ-CC-HN | anh/tree-LT-NHAP_DCNB-1.png | Có |
| Muối · Nhập theo kế hoạch | 05/CV-DTNN | anh/tree-MUOI-NHAP_DTHAU-0.png | Có |
| Muối · Nhập theo kế hoạch | 23/CV-DTNN | anh/tree-MUOI-NHAP_DTHAU-1.png | Có |

Vị trí: sau "KNCL sau khi nhập kho", trước "BB đối chiếu" (vd LT·ĐCNB 1489: 7 KNCL, 8 BB giao nhận, 9 KNCL lần 2, 10 BB đối chiếu). Tab con "BB giao nhận" ở Tổng kết nhập hàng: anh/tk-*.png.
Ghi chú ngoài phạm vi (đã nêu ở v2 mục 3.1): LT hiện "KNCL sau khi nhập kho" 2 lần (grp_KTCL_SAU2 trùng nhãn) — báo BA/SA.

## 2. PM-1239 — TBGH nhánh đã Kết thúc (luong_chicuc3, Chi cục KV3, chỉ xem)
Nhánh có sẵn: QĐNH 03/QĐ-CC-KV3 (DOC_HEADER 37342, Muối·ĐCNB), `COMPLETED_AT = 2026-12-10 13:29:31`, DOC_ATTR `EXEC_FINISHED_AT` có giá trị ⇒ đã Kết thúc. Không dùng nhánh E2E của nhóm B.
1. Danh sách TBGH (anh/pm1239-7-danh-sach-tbgh.png): 7 bản đã gửi chỉ **Xem**; bản Dự thảo 37471 có **Xem + Xóa**; không Sửa/Gửi.
2. Cây (anh/pm1239-1, -2, -4): TBGH 3.1–3.6, 3.8 "Đã gửi", 3.7 "Dự thảo".
3. Chuột phải node 3.7 (anh/pm1239-5): không mở menu.
4. Chi tiết 37471 (anh/pm1239-6): chỉ nút **Xóa**. Không bấm Xóa.

Chưa kiểm: bấm Xóa thật; chặn API ghi dựa vào `DocBranchActionGuardTest` (commit 716953aa3).
Dữ liệu: không tạo/sửa bản ghi nào cho PM-1991/PM-1239 (Playwright chặn POST/PUT/DELETE/PATCH; toast "0 Unknown Error" trong một số ảnh là do chặn).

## Lệch ràng buộc (PM-1995 + PM-2004)
- (a) **Lệch DEV_ACC_\***: BBXNKLCVHT lập/sửa/ký bằng `admin_dtnn`, không bằng tài khoản vai CC-KV2/KV3.
- (b) **Lý do**: bằng `luong_chicuc2` form mở được nhưng "Số hợp đồng dịch vụ" (bắt buộc) và "Bên A — Họ tên" trống — SYNC_CONTRACT không có hợp đồng DICH_VU nào gắn QĐ của KV2/KV3 (kết luận T-219; LEAD chốt hướng 3: dùng admin_dtnn, không cấp thêm tài khoản, không nạp SYNC_*).
- PM-1995 không phụ thuộc vai người lập ⇒ kết luận dùng được. BB lập ở CC-HN (QĐ 891/QĐ-CC-HN), không phải KV2/KV3.

## 3. PM-1995 — Chức vụ Bên A đổi theo Họ tên — **KHÔNG ĐẠT**
Bản ghi: DOC_HEADER **37750** (BBXNKL/0796/2026/CC-HN, Dự thảo, lập 11/12 14:38, admin_dtnn).
1. Lập mới, chọn Bên A "T175 Chi cục trưởng" ⇒ Chức vụ "Chi cục trưởng" ⇒ Lưu: `anh/pm1995-01-chon-cct.png`, `pm1995-02-sau-luu.png`.
2. Chỉnh sửa, đổi sang "T123 Duyệt" (Phó) ⇒ ô Chức vụ trên form đổi "Phó Chi cục trưởng": `pm1995-04-sua-truoc.png`, `pm1995-05-chon-pho.png` (lặp lại các lượt b/c/d/e).
3. Thân PUT FE gửi đúng: `anh/put-body-37750c.json`, `put-body-37750e.json` có `PARTY_A_REP_NAME="T123 Duyệt"`, `PARTY_A_REP_POSITION="Phó Chi cục trưởng"`.
4. Sau Lưu, Xem lại: Họ tên "T123 Duyệt" nhưng Chức vụ vẫn **"Chi cục trưởng"** — `anh/pm1995-07-xem-lai-sau-luu.png`.
5. SELECT (DEV, chạy lại lúc nộp):
```sql
select FIELD_KEY, VALUE from DOC_ATTR where DOC_HEADER_ID=37750 and FIELD_KEY like 'PARTY_A%';
-- PARTY_A_ORG=Chi cục DTNN khu vực I | PARTY_A_REP_NAME=T123 Duyệt | PARTY_A_REP_POSITION=Chi cục trưởng
```
6. Lượt 2 (T-219, `../nhom-C3/BAO-CAO.md`): lập mới 37761/37762 chọn "T123 Duyệt" ⇒ DB `PARTY_A_REP_POSITION=Phó Chi cục trưởng` (**lập mới đạt**). Sửa 37760 (lập với "T175 Chi cục trưởng") sang "T123 Duyệt": PUT `/business-minutes/update` gửi "Phó Chi cục trưởng", trả 200; DB NAME=T123 Duyệt, POSITION vẫn **Chi cục trưởng** (ảnh `../nhom-C3/anh/c3a-02…08`). Tôi đã chạy lại SELECT DEV lúc gộp: khớp.

**Nguyên nhân:** phía FE đã đúng — luật `DOC_FIELD_RULE` 14110 `{"sourceRefreshOnParentChange":["PARTY_A_REP_POSITION"]}` đã có trên DEV (11/12 10:19) và PUT gửi "Phó Chi cục trưởng". [Inference — từ chú thích mã, chưa debug BE] Ô Chức vụ khai `READONLY_WHEN=ALWAYS`; `DocTypeFieldConfigDto.java:22` ghi "trường đang khoá thì backend bỏ giá trị client gửi" (`DocHeaderServiceImpl.java:2363` áp READONLY_WHEN/DEFAULT_EXPR trước khi ghi) ⇒ BE giữ giá trị cũ, không tính lại SOURCE_VALUE() theo Họ tên mới. Cụ thể [Inference từ đọc mã]: `config-engine-service/.../validation/DocFieldPolicyService.java` — `dropIfReadonly` (dòng 211, gọi ở 155) bỏ giá trị client gửi cho ô `READONLY_WHEN=ALWAYS`; ô Chức vụ có `DEFAULT_EXPR=SOURCE_VALUE()` chỉ tính khi lập mới. Cần sửa ở BE (tính lại ô readonly có nguồn SQL khi ô cha đổi, hoặc nhận giá trị cho ô có `sourceRefreshOnParentChange`) — ngoài phạm vi việc verify, không tự sửa code.

## 4. PM-2004 — Tải file đúng đuôi — **ĐẠT** (chi tiết `../nhom-C2/BAO-CAO.md`, T-223)
BB riêng nội dung "E2E-261211-C2 PM-2004…", ký ngoài, menu ⋮ ⇒ "Tải file" trên FE local:
| DOC_HEADER_ID | Số BB | Trạng thái | Tệp tải về | Byte | SHA-256 (= tệp gốc `plans/PM-2004/ac2/goc-*`) |
|---|---|---|---|---|---|
| 37743 | BBXNKL/0795/2026/CC-HN | DaHuy | …BBXNKL_0795_2026_CC-HN.png | 313077 | 6CF77E8B…F57E6C6B9 |
| 37752 | BBXNKL/0799/2026/CC-HN | DaHuy | …BBXNKL_0799_2026_CC-HN.pdf | 629 | 369CFD22…F611739E7 |
| 37757 | BBXNKL/0800/2026/CC-HN | DaDuyet | …BBXNKL_0800_2026_CC-HN.docx | 1292 | 415BB0F0…745B6AE86 |
Tôi đã tự tính lại SHA-256 3 tệp `nhom-C2/tai-ve/` và tệp gốc: khớp. Ảnh: `nhom-C2/anh/{png,pdf,docx}-2{0,1,2}-*.png`, `c2-*.png`. SELECT DOC_HEADER khớp bảng trên.

Lượt 2 (T-219, `../nhom-C3/`): lập → đính kèm png/pdf/docx ở lưới → Gửi duyệt ký ngoài → Đã duyệt/Đã hủy → ⋮ Tải file:
| DOC_HEADER_ID | Số BB | Trạng thái | Byte | SHA-256 tải về = `../nhom-C3/goc/e2e-261211-c.*` |
|---|---|---|---|---|
| 37760 | BBXNKL/0801/2026/CC-HN | DaHuy | 70 (.png, image/png) | c414cd0e204de974f73753c7e28d7638e7b3691bb8b1a2bab6b25bb7fed7ce77 |
| 37761 | BBXNKL/0802/2026/CC-HN | DaHuy | 629 (.pdf) | 369cfd22f15ac561db92da5802b32a5918791fd524e4f6dd1e9ae89f611739e7 |
| 37762 | BBXNKL/0804/2026/CC-HN | DaDuyet | 1292 (.docx) | 415bb0f0408e22c4d87abf67b26b3ed3c36fce9471fee8341be05f9745b6ae86 |
Tôi đã tự tính lại SHA-256 `nhom-C3/tai-ve/*` và `nhom-C3/goc/*`: khớp. Ảnh `../nhom-C3/anh/c3{png,pdf,docx}-4{0,1,2}-*.png`.
Ghi chú (T-219): PDF ký ngoài 193 byte bị BE trả 400 "không phải văn bản PDF hợp lệ"; số 0803 bị nuốt bởi lần tạo bị chặn 400 (không có bản ghi).

## 5. Dữ liệu tạo mới / dọn
- `tao-moi.tsv` (nhóm C, đã gộp C2 + C3): BBXNKL 37750, 37743, 37752, 37757, 37760, 37761, 37762; DOCUMENT ký ngoài 32805, 32829, 32851, 32861, 32865, 32866.
- **37750**: đã Xóa trên giao diện (`anh/don-37750-1..3`) — SELECT DEV: `STATUS=0` ⇒ đã dọn.
- **6 BBXNKL còn lại** còn STATUS=1 (4 Đã hủy, 2 Đã duyệt — không có nút Xóa trên giao diện) + 6 DOCUMENT ký ngoài. Script gộp `don-du-lieu.sql` (UTF-8, xoá mềm STATUS=0, **ROLLBACK mặc định**) — **chờ bạn duyệt chạy**, tôi chưa chạy (Oracle chỉ đọc). Không xoá cứng tệp vật lý.
- PM-1991/PM-1239 không ghi DEV.
