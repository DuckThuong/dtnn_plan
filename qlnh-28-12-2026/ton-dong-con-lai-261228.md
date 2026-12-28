# Tồn đọng còn lại QLNH — 28/12/2026

Thay cho `qlnh-23-12-2026/ton-dong-con-lai-261223.md`. Gộp thêm vòng 118, 119 và danh sách UAT của chị Lương (`task-uat-luong-261223.md`).

- **Mốc docs:** `2981c79f4` (hết vòng 119).
- **Cách kiểm:** đọc code, SELECT DEV và UAT, E2E trên FE + BE local với dữ liệu DEV; #38, #39, #41 kiểm trên DEV. SIT không kết nối được nên chưa kiểm.
- **Trạng thái:** **Done** = đã xử lý và đã kiểm. **Chờ BE lên DEV** = code và cấu hình xong, bản BE mới chưa có trên DEV nên chưa kiểm được trên giao diện. **Chờ quyết**, **Bị chặn** = xem cột cuối.
- **Số thứ tự:** #10–#34 giữ như bản 23/12; #35–#41 là việc mới của bản này.
- **Câu hỏi gửi BA, SA, nhóm xuất hàng:** `cau-hoi-261228.md`.

## 1. Chờ BE lên DEV

| # | Trạng thái | Việc | Đã làm | Còn lại |
|---|---|---|---|---|
| 30 | **Chờ BE lên DEV** | **CHOT-THANG:** chốt tháng áp cả Lưu kho (V112 R03) | Thẻ kho chặn theo ngày phiếu ghi vào thẻ, Thẻ kiểm kê theo ngày kiểm kê; có unit test. DEV đã nạp cấu hình 28/12, công tắc đang TẮT nên chưa chặn chứng từ nào | BE mới lên DEV, bật công tắc rồi E2E. Bật công tắc sẽ chặn cả chứng từ nhập hàng của tháng đã chốt |

## 2. Chờ quyết

| # | Trạng thái | Việc | Hiện trạng | Cần quyết |
|---|---|---|---|---|
| 23 | **Chờ quyết** | **CAT:** Thẻ lô trả 0 thẻ cho Lương thực, Muối | 433 BB nhập đầy kho mang mã nhóm `LT` / `MUOI` / `VT`, màn Thẻ lô so mã `01` / `04`. Chứng từ mới vẫn ghi mã nhóm, nên chỉ di trú dữ liệu cũ thì lỗi quay lại | (A) Màn Thẻ lô đổi mã nhóm sang mã danh mục khi đọc. (B) Di trú 433 dòng và sửa cả chỗ ghi mã, đúng chốt 17/12 của BA nhưng đụng mọi chứng từ dùng mã nhóm. Đề xuất A; chọn A phải báo lại BA |
| 17 | **Chờ quyết** | D60: E2E lô 1483 | Phụ thuộc #23 | Xong #23 |
| 18 | **Chờ quyết** | **D23:** lô 311 còn 60 đơn vị ở hàng cấp cha 1503 | Dữ liệu thử (QĐ `T107-DUYET-8716`, PNK 11035). Dưới 1503 có 20 hàng lá, không suy ra được đúng hàng nào. Toàn DEV có 660 dòng tồn ở hàng cấp cha | Đề xuất để nguyên và đóng, vì là dữ liệu thử. Muốn sửa thì chỉ định hàng lá |
| 10 | **Chờ quyết** | VR-UI: D5, D48 trên giao diện (D21 **Done**) | D21 đạt 28/12: QĐ chỉ có Muối thì BBKK chỉ nạp Muối, QĐ chỉ có Gạo thì chỉ nạp Gạo | D5 phải Gửi duyệt thật một BKCH, D48 phải Lưu thật LNK / PNK vượt trần. Cần đồng ý ghi dữ liệu thử lên DEV |

Ba việc khác chờ anh:

| Việc | Hiện trạng |
|---|---|
| QĐ thử 38301 `407/QĐ-CDTNN` | Còn Dự thảo. Chỉ xóa được ở màn Căn cứ quản lý hàng |
| Thẻ kiểm kê 7253 `CT-THE-KK/0002/CC-KV3` (tạo khi E2E) | Còn Chờ duyệt: để nguyên hay Từ chối |
| PM-2579: ô *Đơn vị ban hành văn bản căn cứ* | Theo bản 23/12: đang khóa, md `quan-ly-van-ban.md:69` ghi "Chọn từ danh mục". Giữ khóa hay mở. Chưa kiểm lại ngày 28/12 |

## 3. Bị chặn

| # | Trạng thái | Việc | Cần gì để gỡ |
|---|---|---|---|
| 24 | **Bị chặn** | **D15:** hợp đồng đồng bộ về không có mã hàng | Hệ hợp đồng chỉ trả tên hàng. Chờ SA (SA-1) |
| 15 | **Bị chặn** | D58 + V94–V96: quyền thao tác / Quản trị kho | QTHT cấp mã quyền trên SIT, UAT (SA-2) |
| 20 | **Bị chặn** | D34: tên sheet Excel dài hơn 31 ký tự | Đã soạn bảng. Chờ BA duyệt (BA-1) |
| 21 | **Bị chặn** | CHAN-DI phía Quản trị kho Chi cục đi | Phân quyền kho + vai ký cho cán bộ CC-DN; 1 tài khoản Quản trị kho CC-DN |
| 14 | **Bị chặn** | D4-E2E: BBĐC / BBGN hình thức khác | Dữ liệu sạch |

## 4. Đưa lên SIT, UAT

- **UAT:** SELECT 28/12 thấy cấu hình của UAT 1, 2, 3, 5, 6 và phần ĐVT của UAT 8 đã có. Chưa in thử trên UAT để xác nhận.
- **UAT còn thiếu:**
  - `update-nhap-hang-261223-kt97-ket-thuc-chi-chan-cho-duyet.sql`: popup Kết thúc vẫn chặn bởi bản Dự thảo.
  - `data-261223-lk113-chuong-the-kho-the-kiem-ke.sql`: chưa có mẫu chuông cho Thẻ kho, Thẻ kiểm kê nên không có thông báo.
  - #38, #41: đã đạt trên DEV, chưa chạy UAT. #30 chờ đạt trên DEV. Riêng #39 phải tải mẫu và đổi đường dẫn riêng, vì UAT lưu mẫu ở đường dẫn khác DEV.
- **SIT:** chưa kết nối được. Các cấu hình ngày 23/12 của LinhDt101 nay có script để chạy (#40).

## 5. Theo dõi, chưa thành việc

- System Test T-390 (docs 23/12) ghi 3 lỗi Xuất danh sách, tester ghi phải chạy lại đúng vai để xác nhận: danh sách rỗng vẫn tải tệp (22 ca); Thẻ kiểm kê không tải được tệp khi có dữ liệu (3 ca); Nhập hàng vào kho chỉ xuất 10 / 66 dòng (1 ca).
- V119 T03 (ẩn *Đổi người ký*) và T04 (thay QĐ Cục không mở lại nhánh): đọc code thấy khớp, chưa E2E.
- Tên hàng ghép thêm `%` sau tỷ lệ tấm, nên hợp đồng ghi sẵn "15%" ra "15%%"; tên hàng đã có đủ thuộc tính thì đuôi bị lặp hai lần. Có từ trước #38. DEV có 11 dòng "%%" và 29 dòng lặp, người tạo đều là tài khoản thử hoặc quản trị; UAT không có dòng nào. Cần sửa nếu hệ hợp đồng trả tỷ lệ tấm kèm dấu %.
- Mẫu PNK in "Bộ phận: Điểm kho Điểm kho Phúc Lý": lặp chữ khi tên điểm kho đã có "Điểm kho".
- Dữ liệu E2E vòng 119 để lại trên DEV (nhánh `22/QĐ-CC-KV3`): QĐ `426/QĐ-CDTNN` (39522) Đã duyệt, thay `398/QĐ-CDTNN`; `BCKQ/0003/2026/CC-KV3` (38035) Đã duyệt; `BCKQ/0008/2026/CC-KV3` (39523) Dự thảo.

## 6. Đã xong

| # | Trạng thái | Việc | Kết quả kiểm 28/12 |
|---|---|---|---|
| 13 | **Done** | D62-a: 5 mẫu Jasper và bản in PNK không còn Nợ / Có | Đọc 5 mẫu trên DEV (CLGNK, CLVTTBNK, CLMNK, CLGNK_V1, CLTNK) và mẫu PNK: không có chữ Nợ / Có |
| 22 | **Done** | BBBGK-SOQD: ô Số QĐ nhận văn bản cấp Cục gốc | Nhánh `1581/QĐ-CC-HN` có thêm `155/CV-CDTNN`; nhánh `41/QĐ-CC-HN` có thêm `36/QĐ-DTNN`; nhánh có QĐ giao chỉ tiêu và lập ngoài cây không có thêm. Kiểm ở danh sách chọn, chưa lập biên bản |
| 26 | **Done** | KT-97: Kết thúc chỉ bị chặn bởi Chờ duyệt | DEV đã tắt 2 dòng chặn; QĐ có bản Dự thảo không còn nhóm Dự thảo trong popup. UAT chưa tắt (mục 4) |
| 29 ① | **Done** | Thẻ kiểm kê Dự thảo chỉ người tạo được Sửa · Xóa | Thẻ 2935: người tạo `thukho_kv3` có Cập nhật, Xóa, ô chọn xóa hàng loạt; `luong_chicuc3` chỉ có Xem, Gửi duyệt, Tải file |
| 31 | **Done** | PNK in và lưu Lệnh Đã duyệt gần nhất, chặn Hủy Lệnh | PNK 39070 lưu đúng `LNK/3173/2026/CC-HN/QLHDT`, ngày 23/12; LNK 38702 bị khóa Hủy. [Inference] khóa do PNK tham chiếu; chưa loại trừ khóa do trạng thái nhánh |
| 32 | **Done** | NGAY-115: BKPN, BBGN | Ngày lập trước ngày nhập kho muộn nhất bị chặn ở cả hai. BBGN: Ngày kết thúc nhập trước ngày bắt đầu hoặc sau Ngày lập đều bị chặn |
| 33 | **Done** | SL-116: ĐVT `-` chưa khai | DEV đã khai = 0; PNK 38000 đã E2E đạt 23/12 |
| 34 ② | **Done** | Câu báo bảng BBGN rỗng | Hiện "Chưa có Phiếu nhập kho Đã duyệt cho lô × hợp đồng này." |
| 35 | **Done** | BCKQ-119: Báo cáo kết quả của lần Kết thúc trước | BCKQ/0003 còn Chờ duyệt vẫn lập được BCKQ/0008; duyệt BCKQ/0003 xong thì khóa Hủy bật |
| 36 | **Done** | KK-MOLAI-119: thay QĐ xử lý chênh lệch sau Kết thúc thì mở lại nhánh kiểm kê | Đạt trên nhánh `22/QĐ-CC-KV3`. Phần giữ *Lý do* lần trước chỉ có unit test |
| 37 | **Done** | KT-POPUP-118: popup Kết thúc liệt kê đủ các nhóm chưa đạt | Đạt trên QĐ 36109 và 38740. Nhóm kiểm kê mới có unit test |
| 38 | **Done** | UAT 4: mùa vụ hiện "0" trong tên hàng | Ô chọn của LNK, PNK, BKCH, BBĐC trên web DEV: mã `0` ra "Đông - xuân", `2` ra "Hè - thu", giá trị đã là chữ thì giữ nguyên. Chứng từ đã lưu giữ tên cũ (UAT: PNK 38736, 38738, BKPN 38753) |
| 39 | **Done** | UAT 7: bản in PNK, dòng "Nhập tại kho" vỡ bố cục | Xem PDF dựng trên DEV của PNK 38220, 37087, 39070: tên lô dài xuống dòng, "Địa điểm" không chen vào giữa. Bản xem là bản chưa ký số |
| 40 | **Done** | Script DB của LinhDt101 chưa có trong repo | Không còn tệp gốc trên máy nên dựng lại từ dữ liệu DEV, kèm ROLLBACK: `update-nhap-hang-261223-ngay-sole-lenh-qhns.sql`, `data-261223-lk113-chuong-the-kho-the-kiem-ke.sql`. Câu kiểm của tệp thứ nhất khớp DEV cả 10 mục; chưa chạy thử trên môi trường trống |
| 41 | **Done** | Form Báo cáo kết quả nhập chờ 10 giây | Lập mới từ cây trên web DEV (`luong_chicuc3`): ô *Số QĐ cấp thực hiện* hiện sau 1,2 giây. Gốc của độ chậm là luật phân quyền 107, xem XH-1 trong tệp câu hỏi |
