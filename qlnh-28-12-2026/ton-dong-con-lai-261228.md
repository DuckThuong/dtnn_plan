# Tồn đọng còn lại QLNH — 28/12/2026

Thay cho `qlnh-23-12-2026/ton-dong-con-lai-261223.md`. Gộp thêm vòng 118, 119 và danh sách UAT của chị Lương (`task-uat-luong-261223.md`).
Chỉ gồm việc **còn thiếu**, **còn E2E** và **bị chặn**.

- **Mốc docs:** `2981c79f4` (hết vòng 119). Mốc trước: `fdfd50375` (vòng 117).
- **Cách kiểm:** đọc code, commit và SELECT DEV ngày 28/12. E2E local chạy cho #35–#37; #35, #36 có ghi dữ liệu DEV trên nhánh `22/QĐ-CC-KV3` (xem mục 7). SIT, UAT không kết nối được nên chưa kiểm.
- **Nhãn:** [Inference] = suy từ đọc code, chưa chạy thử. [Unverified] = chưa có bằng chứng.
- **Số thứ tự:** #10–#34 giữ như bản 23/12; #35–#41 là việc mới của bản này.
- Tên docs viết gọn, gốc `docs/business/docs/nhap-hang/`: `qdnh` = `nhap-hang/quyet-dinh/qd-nhap-hang.md`, `bckq` = `nhap-hang/quan-ly-nhap-kho/bao-cao-ket-qua.md`, `qlvb` = `quan-ly-van-ban.md`, `quy-uoc` = `_quy-uoc/quy-uoc-ql-nk.md`, `tong-quan` = `0-thiet-ke-tong-quan.md`.

## 1. Việc mới từ vòng 118, 119

#36, #37 đã xong (xem *Đã đóng*). #35 còn một bước E2E:

| # | Việc | Đã kiểm | Còn E2E |
|---|---|---|---|
| 35 | **BCKQ-119** (Cao): Báo cáo kết quả Dự thảo / Chờ duyệt của lần Kết thúc trước (V119 R01) | E2E 28/12 trên nhánh `22/QĐ-CC-KV3`: BCKQ/0003 còn Chờ duyệt vẫn lập được BCKQ/0008 | Duyệt BCKQ/0003 bằng tài khoản `luonght3_tckt`: duyệt được, duyệt xong không Hủy được |

V119 T03 (ẩn *Đổi người ký*) và T04 (thay QĐ Cục không mở lại nhánh): mới đọc code thấy khớp, chưa E2E. T01 chỉ sửa câu chữ docs.

## 2. Việc cũ làm được ngay

| # | Việc | Người | Còn thiếu gì | Bước tiếp |
|---|---|---|---|---|
| 26 | **KT-97** (Cao): Kết thúc chỉ bị chặn bởi Chờ duyệt (V97 R01) | Anh | DEV vẫn bật `FINISH_BLOCK_DRAFT` và `FINISH_BLOCK_SERIAL_IN_PROGRESS` (bật lại 11:59 ngày 23/12, sau E2E) | Xác nhận DEV đã có bản BE `df59e6785`, rồi chạy `update-nhap-hang-261223-kt97-ket-thuc-chi-chan-cho-duyet.sql`. Chưa chạy thì popup Kết thúc (#37) còn nhóm Dự thảo |
| 38 | **UAT 4:** mùa vụ hiện "0" trong tên hàng (PNK 38736) | Anh | Chưa thấy commit | Kiểm `SYNC_CONTRACT_GOODS.CROP_SEASON` của HĐ `HD2600391208_2612081430` trên UAT; đưa về mã có trong danh mục CROPSEASON |
| 39 | **UAT 7:** bản in PNK, dòng "Nhập tại kho" vỡ bố cục | Anh | Chưa thấy commit | Sửa mẫu in PNK: "Nhập tại kho (ngăn kho): …" bên trái, "Địa điểm: …" bên phải |
| 18 | **D23:** lô 311 còn tồn ở hàng cha 1503 | LinhDt101 | SELECT DEV 28/12: hàng 1503 còn 60 (hàng 1515 có 36.200) | Làm script riêng kèm ROLLBACK |
| 23 | **CAT:** di trú mã loại hàng `01/02/04` | LinhDt101 | DEV còn 433 BB nhập đầy kho (mọi trạng thái) mang mã cũ: `LT` 244, `MUOI` 188, `VT` 1. Màn Thẻ lô vì vậy trả 0 thẻ cho Lương thực, Muối | Làm script di trú mã, rồi mở #17 |
| 24 | **D15:** sửa bước đồng bộ `SYNC_CONTRACT_GOODS → GOODS` | LinhDt101 | Chưa thấy commit | Sửa job đồng bộ + script bù |
| 41 | Form Báo cáo kết quả tải chậm: ô ẩn `EXPORT_REASON_DISPLAY` quá hạn 10 giây | truongvt3 | Đo 28/12 trên DEV với `luong_chicuc3`: 10,2 giây rồi trả rỗng; trong lúc chờ, ô *Số QĐ cấp thực hiện* để trống. Ô này lấy Lý do xuất, dùng chung cho cả BCKQ nhập | Không gọi ô này ở chiều nhập, hoặc sửa câu SQL. 10 loại chứng từ đang khai cùng câu SQL |
| 40 | Script DB của LinhDt101 chưa có trong repo | LinhDt101 | Không thấy `ngay115`, `sl116` / `sl116b`, `lnkpnk`, `nho106` / `nho106b`, `lk113` trong `db/` | Đưa vào `config-engine-service/src/main/resources/db/` kèm ROLLBACK; cần cho SIT, UAT |

## 3. Còn E2E

| # | Việc | Người | Ghi chú |
|---|---|---|---|
| 29 ① | Thẻ kiểm kê Dự thảo chỉ người tạo được Sửa · Xóa | LinhDt101 | BE `73b468e0e`, FE `8bfceeae`. Chưa thấy kết quả E2E |
| 31 | PNK in và lưu Lệnh Đã duyệt gần nhất, chặn Hủy Lệnh | LinhDt101 | BE `daecea3db`, DEV `lnkpnk-261223`. Chưa thấy kết quả E2E. Gồm cả lỗi UAT 6 (chọn sai Lệnh) |
| 34 ② | Câu báo bảng BBGN rỗng | LinhDt101 | DEV `nho106b-261223`, câu đã đúng md. Chưa thấy kết quả E2E |
| 32 | NGAY-115: BKPN, BBGN | LinhDt101 | LNK, BBĐC đã đạt; thiếu dữ liệu thử |
| 10 | VR-UI (D5, D21, D48) trên giao diện | LinhDt101 | Ưu tiên thấp |
| 22 | BBBGK-SOQD: 2 nhánh | LinhDt101 | Ưu tiên thấp |

## 4. Bị chặn

| # | Việc | Người | Cần gì để gỡ |
|---|---|---|---|
| 30 | CHOT-THANG: chốt tháng theo ngày nghiệp vụ, áp cả Lưu kho | LinhDt101 | BA trả lời LK-1 (`qlnh-23-12-2026/cau-hoi-261223.md`) |
| 15 | D58 + V94/V95/V96: quyền thao tác / Quản trị kho | Anh | SA trả lời Q88 (cùng tệp) |
| 17 | D60: E2E lô 1483 | LinhDt101 | Xong #23 |
| 21 | CHAN-DI phía Quản trị kho Chi cục đi | Anh | Phân quyền kho + vai ký cho cán bộ CC-DN; 1 tài khoản Quản trị kho CC-DN |
| 14 | D4-E2E: BBĐC / BBGN hình thức khác | LinhDt101 | Dữ liệu sạch |
| 13 | D62-a: 5 mẫu Jasper + bản in PNK không còn Nợ / Có | LinhDt101 | Quyền MinIO |
| 20 | D34: bảng rút gọn tên sheet dài hơn 31 ký tự | LinhDt101 | [Unverified] chưa rõ đã soạn chưa; soạn xong gửi BA |

## 5. Đưa các sửa UAT của chị Lương lên SIT, UAT

UAT 1, 2, 3, 5, 6 và phần ĐVT của UAT 8 đã sửa trên DEV. SIT, UAT chưa kiểm được ngày 28/12.

- **UAT 2, 3, 5 (mẫu in):** mỗi môi trường dùng file mẫu khác nhau, script hiện có chỉ khớp bản của DEV nên chạy ở SIT, UAT là 0 dòng. Phải làm mẫu và script riêng.
- **UAT 1, 6, 8 (ĐVT):** cần chạy script ở SIT, UAT. Script của UAT 6 chưa có trong repo (#40).

## 6. Câu hỏi mới gửi BA (SaCTM)

**ĐVT-TAN — Chứng từ có ĐVT Tấn có được nhập số lẻ không?**

- **Vì sao hỏi:** V116 R01 (`quy-uoc:34`) chỉ cho ĐVT kg có phần thập phân. Từ 23/12, ĐVT trên QĐ nhập kho, LNK, PNK, BBGN lấy theo hợp đồng.
- **Phạm vi:** trên DEV, 1.095 / 2.341 dòng hàng hợp đồng ghi Tấn. Luật số nguyên đang áp cho LNK, PNK, BBGN, BB kiểm kê.
- **Hệ quả:** [Inference] hợp đồng ghi Tấn thì không nhập được 1,5 tấn trên PNK.
- **Đề xuất của dev:** cho Tấn tối đa 3 chữ số thập phân (bằng độ chính xác 1 kg).
- **Trả lời:**

## 7. Anh quyết

| Việc | Hiện trạng |
|---|---|
| QĐ thử 38301 `407/QĐ-CDTNN` | Còn Dự thảo. Chỉ xóa được ở màn Căn cứ quản lý hàng |
| Thẻ kiểm kê 7253 `CT-THE-KK/0002/CC-KV3` (tạo khi E2E) | Còn Chờ duyệt: để nguyên hay Từ chối |
| PM-2579: ô *Đơn vị ban hành văn bản căn cứ* | Theo bản 23/12: đang khóa, md `qlvb:69` ghi "Chọn từ danh mục". Giữ khóa hay mở. Chưa kiểm lại ngày 28/12 |

Dữ liệu E2E vòng 119 để lại trên DEV (nhánh `22/QĐ-CC-KV3`): QĐ `426/QĐ-CDTNN` (39522) Đã duyệt, thay `398/QĐ-CDTNN`; `BCKQ/0008/2026/CC-KV3` (39523) Dự thảo.

## 8. Theo dõi, chưa thành việc

System Test T-390 (docs 23/12) ghi 3 lỗi Xuất danh sách, tester ghi phải chạy lại đúng vai để xác nhận: danh sách rỗng vẫn tải tệp (22 ca); Thẻ kiểm kê không tải được tệp khi có dữ liệu (3 ca); Nhập hàng vào kho chỉ xuất 10 / 66 dòng (1 ca).

## Thứ tự đề xuất

1. #26 KT-97.
2. E2E bước còn lại của #35.
3. #38, #39 (UAT).
4. #23 → #17, #18, #24, #40.

## Đã đóng so với bản 23/12

| # | Việc | Kết luận |
|---|---|---|
| 33 | SL-116: ĐVT `-` chưa khai | DEV đã khai = 0 (`sl116b-261223`); PNK 38000 đã E2E đạt 23/12. Phần script chuyển sang #40 |
| 37 | KT-POPUP-118: popup Kết thúc liệt kê đủ các nhóm chưa đạt | E2E local 28/12 đạt trên QĐ 36109 và 38740. Nhóm kiểm kê mới có unit test, chưa gặp dữ liệu thật trên màn hình |
| 36 | KK-MOLAI-119: thay QĐ xử lý chênh lệch sau Kết thúc thì mở lại nhánh kiểm kê | E2E 28/12 đạt trên nhánh `22/QĐ-CC-KV3`: duyệt bản thay thế thì nhánh về Đang thực hiện, Kết thúc lại được. E2E lộ thêm 2 lỗi, đã sửa. Phần giữ *Lý do* lần trước chỉ có unit test vì nhánh này nhập đủ |
