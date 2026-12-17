# Rà soát Jira + verify DEV — 14/12/2026

Phạm vi: 13 issue giao @thuongtd6 chưa Closed (11 Resolved, 2 In Progress). Issue Closed do tester đã đóng, không rà lại.
Cách kiểm:
- Jira: mô tả + comment.
- Git: origin/main BE + FE, gồm các merge 12–13/12.
- Bundle FE DEV: tải 08:48 14/12, đủ 288 chunk.
- API/DB DEV: chỉ đọc.
- Playwright: script chặn mọi request ghi.

Bằng chứng: `plans/verify-261214/<PM-xxxx>/`.

## Bảng tổng hợp

| Jira | Yêu cầu | Code/Commit (đã ở origin/main) | Jira | Kết quả DEV | Kết luận | Việc cần làm |
|---|---|---|---|---|---|---|
| PM-2063 | treeRoot trên URL = id QĐ gốc cây | FE 8dbba891 | Resolved | FE đã deploy. Mở từ danh sách / từ QĐ con / F5 đều ra treeRoot=37570 | **Done** | — |
| PM-2066 | NHVK không có nút Xóa | FE 84398345 | Resolved | FE đã deploy. Không có Xóa ở chi tiết và danh sách; PNK Dự thảo vẫn sửa serial được | **Done** | — |
| PM-1988 | BBĐC hiện đủ PNK, xuống dòng | FE d22685da | Resolved | FE đã deploy. 13106 đủ 13 PNK; 37277 đủ 17; 16338 đủ 8; không cắt | **Done** | — |
| PM-2004 | Tải file BBXNKLCVHT giữ đúng đuôi, mở được | FE 4a77aa12 | Resolved | FE đã deploy. .png và .xlsx đúng đuôi, SHA khớp tệp gốc | **Done** (theo AC) | Ca biên: tệp .txt tải về thành .pdf. Màn danh sách không truyền tên tệp server. Ngoài AC, đề xuất sửa nhỏ |
| PM-2064 | Link theo chứng từ đang xem; F5 ở NHVK hiện đủ PNK; nhánh 1 PNK thì mở thẳng phiếu | FE 521499b8 | Resolved | FE đã deploy. Link theo chứng từ: Đạt. F5 đủ PNK: Đạt. "Nhánh 1 PNK mở thẳng phiếu" (docs `nhap-hang-vao-kho.md:14`): **không có trong code** | **Fixed but Incomplete** | Sửa FE: chỉ 1 PNK thì tự mở phiếu đó |
| PM-2065 | Danh sách / file xuất NHVK đúng 7 cột | BE 9e32e0cfb | Resolved | BE đã deploy. Lưới và file xuất 7 cột, "Hoàn thành": Đạt. "Đang nhập" / "Hủy theo phiếu": DEV không có dữ liệu | **Pending DEV Verification** (phần kiểm được đều Đạt) | Kiểm khi có NHVK Đang nhập / Hủy |
| PM-2061 | File Excel/UI ngày bảo hành dd/mm/yyyy | BE 56dc31afa | Resolved | BE đã deploy. File mẫu để cột ngày dạng chữ: Đạt. Import 11/12/2026: chưa kiểm được, LEAD chưa tạo được file thử hợp lệ (DEV báo "Không đọc được tệp Excel") | **Pending DEV Verification** | Tiêu đề issue (nút Lưu / Excel khi Hoàn thành) KHÁC mô tả (định dạng ngày) ⇒ cần người báo chốt AC |
| PM-2059 | Import kiểu 3 trùng Mã bộ phận phải báo lỗi, không ghi đè | FE 777cab86 | Resolved | FE đã deploy (có câu báo trùng dòng). Chưa import thử: cần NHVK có PNK Vật tư kiểu 3 đang Dự thảo | **Pending DEV Verification** | Import file Jira `Mau_serial_tb_bp.xlsx` trên PNK kiểu 3 Dự thảo. grid-import chỉ đọc, không Lưu |
| PM-2062 | Số NHVK lấy ký hiệu Chi cục (CC-KV3) | BE b2fa9c102 (script cấu hình) | In Progress | Cấu hình đã có trên DEV (ô STOREHOUSE_ID, nguồn ra kho 91889 → CC-KV3). Chưa có NHVK nào lập sau khi sửa | **Pending DEV Verification** | Cần lập 1 NHVK mới (ghi DEV). Lưu ý: lấy WAREHOUSE.CODE, không đọc DOC_NO_SYMBOL (trên DEV hai giá trị trùng nhau) |
| PM-2039 | File mẫu thêm sheet "Bo-phan-theo-loai" | FE 9b868176 | In Progress | Kiểu 3 có sheet: Đạt. Kiểu 2 (file đính kèm của issue) không có | **Fixed but Incomplete** | Chờ BA chốt kiểu 2 có cần sheet phụ không. Docs `nhap-hang-vao-kho.md:96` chỉ quy định cho kiểu 3 |
| PM-1995 | BBXNKL Chức vụ Bên A đổi theo Họ tên | Cấu hình luật 14110 + BE c1a9f1452 | Resolved | Form Sửa 14093: đổi T175 ↔ T123 ra đúng Chi cục trưởng / Phó, body gửi đúng. Lưu xong DB: chưa kiểm (cần ghi). BE có thể đã deploy (suy từ e943c93b8, chưa chứng minh trực tiếp) | **Pending DEV Verification** | Lưu bản Dự thảo 14093 rồi SELECT (cần anh cho phép ghi) |
| PM-1990 | BBĐC Đã duyệt không hiện "Đổi người ký" khi người Hủy còn hiệu lực | BE 936c7b4bc, 3e1383a70 | Resolved | 37537 không có nút, nhưng do nhánh đã Hoàn thành (khoá Hủy), không phân biệt được. Ca có nút (36393, 936): admin_dtnn đã mất quyền CC-HN từ 11/12 | **Pending DEV Verification** | Cần tài khoản Quản trị kho CC-HN, hoặc cấp lại quyền kho 6 cho admin_dtnn |
| PM-1947 | Việc của tôi hiện giờ giao thực tế (sau đổi người ký) | BE a2facd563 | Resolved | BE đã deploy. API: 11/11 việc của admin có mốc giao khớp lịch sử giao tới mili giây. Chưa xem trên giao diện ca đổi người ký | **Pending DEV Verification** (API Đạt) | Đổi người ký 1 chứng từ sang tài khoản test rồi xem Việc của tôi (ghi DEV) |

## Verify DEV lần 2 (T-247, 14/12 09:30–10:20, có ghi dữ liệu test)

Bằng chứng: `plans/verify-261214/<PM>/lan-2/` hoặc `ghi-dev/`, lỗi tester ở `tester-nhvk-pnk/`.

| Jira | Kiểm thêm trên DEV | Kết quả | Kết luận mới |
|---|---|---|---|
| PM-1995 | Sửa + Lưu BBXNKL 14093 (admin): T123 Duyệt ⇒ DB `Phó Chi cục trưởng`; T175 ⇒ `Chi cục trưởng`. Thêm ca gọi thẳng API gửi Họ tên T123 kèm Chức vụ giả `Chi cục trưởng` (đúng lỗi cũ 37538/37750/37760) ⇒ BE bỏ giá trị client, lưu `Phó Chi cục trưởng` | Đạt cả 3 ca. 22 DOC_ATTR khác, lưới, trạng thái không đổi | **Done** |
| PM-2061 | Import parse-only (không Lưu) trên NHVK 34062 / PNK/2278: ô chữ `11/12/2026`, ô chữ `25/12/2026`, ô Date 11/12/2026 | grid-import 200, lưới hiện 11/12/2026 · 25/12/2026 · 11/12/2026, không đảo | **Done** (theo mô tả). Tiêu đề issue vẫn khác mô tả, cần người báo chốt |
| PM-2059 | Import file tester `Mau_serial_tb_bp.xlsx` vào PNK/2153 (NHVK 29556, kiểu 3, Dự thảo); 2 ca: lưới trống và lưới đã có 6 serial | Báo "Tệp có dòng trùng, chưa nhập dữ liệu. Dòng 6, 7: Mã bộ phận PK-MF-01 bị trùng (MRXCAHKD30kVA)", lưới giữ nguyên | **Done** |
| PM-2065 | Danh sách + file xuất bằng tài khoản quản trị (Vật tư, nhập theo kế hoạch) | 7 cột đúng; file có đủ "Đang nhập" (PNK/2320–2322), "Hủy theo phiếu" (PNK/2342), "Hoàn thành" | **Done**. Ngoài AC: thứ tự dòng trong file khác màn hình (STT lệch) |
| PM-2062 | Tìm PNK Vật tư chưa có NHVK mà tài khoản của phòng lưu serial được | Không có: chỉ còn phiếu CC-HN (ZZT1968-01..09), không tài khoản nào của phòng còn quyền Chi cục CC-HN; KV3 hết PNK chưa nhập; KV2 không có PNK Vật tư | **Pending DEV Verification** — thiếu tài khoản/dữ liệu. Rủi ro: WAREHOUSE không có khoá tới đơn vị, mã kho trùng DOC_NO_SYMBOL chỉ do đặt trùng chuỗi |
| PM-1947 | Tìm chứng từ chờ ký đổi được người ký sang tài khoản test | admin không có quyền đổi (mất quyền kho CC-HN); KV2 chỉ 3 chứng từ chờ duyệt, không có ứng viên là tài khoản test; KV3 không có chứng từ chờ duyệt. Không ghi | **Pending DEV Verification** (API Đạt từ lần 1) |
| PM-1990 | Tìm BBĐC Đã duyệt ở nhánh chưa kết thúc, xem bằng Quản trị kho KV2/KV3 | Chỉ có 37537 (nhánh đã Hoàn thành, khoá Hủy). Ca CC-HN 936 (người Hủy bị khoá ⇒ có nút), 36393 (rời đơn vị ⇒ có nút), 23441 (còn hiệu lực ⇒ không nút) cần Quản trị kho CC-HN | **Pending DEV Verification** — thiếu tài khoản |
| Lỗi tester NHVK → PNK | luong_chicuc3: QĐ 390 → 15/QĐ-CC-KV3 → node 5 → node 4.1 PNK/0008; mở thẳng URL cũ của tester; mở NHVK 37784 từ danh sách | Cả 3 kịch bản: URL đổi sang `/37726?docCode=PNK…&treeRoot=37570`, có `GET render?code=PNK&id=37726` + `GET business-minutes/37726`, F5 vẫn PNK/0008 | **Không còn tái hiện** (ảnh tester chụp trước khi FE 521499b8 lên DEV) |

Ba issue còn Pending cùng thiếu **một tài khoản Quản trị kho Chi cục CC-HN** (vd luong_chicuc1 / luong_thutruong), hoặc bật lại quyền kho CC-HN cho admin_dtnn. Có một trong hai là chạy tiếp được PM-2062, PM-1990, phần lớn PM-1947.

Dữ liệu DEV đã chạm: chỉ BBXNKL 14093 (3 DOC_ATTR + audit DOC_HEADER), ghi ở `plans/verify-261214/tao-moi.tsv`. Không tạo bản ghi mới.
- Hoàn nguyên: `plans/verify-261214/sql/hoan-nguyen-14093-261214.sql` — mã tệp `cb15f4c76a5a` (4 câu UPDATE, có điều kiện theo giá trị hiện tại).
- ROLLBACK: `hoan-nguyen-14093-261214-ROLLBACK.sql` — mã tệp `f5e510b50c09`.
- Chưa chạy, chờ anh duyệt.

Ghi nhận phụ:
- Lưu 14093 lần đầu, FE tự điền lại ô chỉ đọc "Bên A – Đơn vị" từ `Chi cục Dự trữ Hà Nội` sang `Chi cục DTNN khu vực I` (tên đơn vị hiện hành). Không thuộc AC PM-1995.
- Mở URL bản ghi NHVK có lúc ra thẳng bản ghi đã lưu thay vì lưới phiếu (2/6 lần). Chưa có ảnh, chưa xác minh nguyên nhân.

## Verify DEV lần 3 (14/12 10:13–10:55, sau khi bật lại quyền kho CC-HN cho admin_dtnn)

Quyền kho: WAREHOUSE_PERMISSION 50 (CC-HN) + 1385 (DK-HN-01) bật lại bằng script mã `6bdb385e0598` (anh cho phép 10:09). Hai dòng này do `tuyenhd-admin-period-lock-1112` tắt 11/12 16:27. ROLLBACK mã `c4c88a90128f`, chưa chạy.

| Jira | Kết quả | Kết luận |
|---|---|---|
| PM-1990 | 936 (người Hủy bị khoá, `standing=LOCKED`) có nút; 36393 (rời đơn vị, `LEFT_UNIT`) có nút; 23441 (linhdt101 còn hiệu lực) không nút, API 400 "still active…". Cả 3 `cancelLocked=false`. Bằng chứng `PM-1990/lan-3/` | **Done** |
| PM-2062 | Lưu serial `E2E-261214-SN-2062-1` cho PNK/ZZT1968-01/2026/CC-HN ⇒ NHVK mới 37988 `NHVK/0056/2026/CC-HN`, STOREHOUSE_ID=16 (kho → Chi cục CC-HN). NHVK cũ cùng Chi cục trước bản sửa ra đuôi `CCKVI` (vd 36502). Bằng chứng `PM-2062/lan-3/` | **Done** |
| PM-1947 | admin nay đổi được người ký nhưng chỉ có 19273 BKCH/0556 nhận admin làm ứng viên. Đổi sang admin xong thì không đổi lại được về thukho_luong, vì người cũ không nằm trong danh sách ứng viên. Anh confirm 10:56 ⇒ đã đổi + trả lại bằng script (xem dưới) | **Done** |
| PM-2064 (ca 1 PNK, code T-237 chưa lên DEV) | FE local + BE DEV, admin, nhánh 1535/QĐ-CC-HN (1 PNK/2404): bấm node "Nhập hàng vào kho" không phản hồi (không mở màn, không lỗi), trên DEV cũng vậy (T-237 đã ghi). Mở thẳng URL thì màn không nạp danh sách phiếu. Chưa chứng minh được trên giao diện; spec 6/6 đạt | **Chưa verify E2E** |

Dữ liệu mới: NHVK 37988 — script xoá mềm `sql/don-nhvk-2062-261214.sql` mã `fe2655a114f1`, ROLLBACK `fb7b54a48f1b`. **Đã chạy 14/12 ~10:58.**

**PM-1947 — Done** (anh confirm 10:56): admin đổi người ký bước GIÁM SÁT của 19273 BKCH/0556/2026/CC-HN từ thukho_luong sang admin_dtnn lúc 10:59:12. Việc của tôi của admin hiện thẻ "vừa được giao", `actionAt=2026-12-14T10:59:12.475`, trong khi task tạo 2026-11-17 13:16:03. Bằng chứng `PM-1947/lan-3/to-admin/`.
- Đổi lại: giao diện không trả về được (thukho_luong giữ dòng MANUAL BKCH_k2 ⇒ bị loại khỏi ứng viên k1). Đã trả bằng script `sql/tra-nguoi-ky-19273-261214.sql` mã `2ba6d84b699d` (ROLLBACK `c806660a4a0e`). Kiểm sau: task về thukho_luong REV 2, Việc của tôi admin về 11 việc, options `current=thukho_luong`. Thông báo "được giao" đã gửi admin thì không thu hồi.

**Hoàn nguyên 14093:** đã chạy mã `cb15f4c76a5a` (anh cho phép 10:56). SELECT khớp trạng thái trước verify.

## Thay đổi Jira
- **Không chuyển trạng thái issue nào.**
  - Issue Done đều đang Resolved sẵn.
  - Từ Resolved không có thao tác chuyển về In Progress.
  - Anh đã chốt 11/12: phát hiện lỗi lại thì giữ Resolved, sửa và check local, anh push DEV.
