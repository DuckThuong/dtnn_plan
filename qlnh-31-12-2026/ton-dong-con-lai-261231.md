# Tồn đọng còn lại — BC16 — 31/12/2026

Gom từ sheet `DTNN_Danh sách lỗi` (15:41) và trao đổi với chị Lương ngày 31/12. 7 lỗi còn mở, gộp thành **3 gói theo vùng sửa** để giao việc.

- **Báo cáo:** Xuất, nhập, tồn lương thực theo hình thức nhập (`XNTLTHT`).
- **Docs:** `md16` = `16. BC_XuatNhapTonTheoHinhThuc.md`, `md chung` = `Mo_ta_chung_bao_cao.md`.
- **Nơi sửa:** cả 3 gói chỉ sửa mẫu in và SQL trong `XNTLTHT-261230.jrxml`. Không sửa FE, không sửa Java.
- **Điểm bắt đầu:** cả 7 lỗi làm lại từ đầu trên mẫu đang có trong repo và trên DEV (mẫu #133, sha `9bd47e07`). Không dùng lại bản sửa thử chiều 31/12.
- **Bỏ:** #133. Chị Lương chốt 31/12: Kế hoạch chỉ lấy theo QĐ gốc.

## Giao việc

| Gói | Lỗi | Vùng sửa | Người làm | Phụ thuộc |
|---|---|---|---|---|
| **A. Kế hoạch** | #149, #150 | Cột Kế hoạch (đợt 1, bổ sung) | | Câu 1 mục 4 |
| **B. Xuất, tồn kho** | #151, #152, #155 | Cột Xuất gạo, Tồn kho đến nay | | Câu 2 mục 4 (chỉ #155) |
| **C. Hiển thị, Excel** | #153, #154 | Ô số, đầu trang bên trái | | Không |

**3 gói sửa chung một tệp mẫu.** Giao một người làm cả 3 là gọn nhất. Nếu chia người thì làm lần lượt C → B → A, người sau lấy bản của người trước. Cuối cùng chỉ ra một mẫu và một script `update-report-xntltht-tach-thoc-gao-261230.sql`.

## 1. Gói A — Kế hoạch

| # | Trạng thái | Việc | Yêu cầu | Cần sửa | Đạt khi |
|---|---|---|---|---|---|
| 149 | **Chưa làm** | Kế hoạch từ Điểm kho trở xuống đang lấy theo QĐ Chi cục 1594 | Mọi cấp lấy theo QĐ gốc, không lấy 1592, 1594. Dòng cha = tổng các dòng con (`md16:36`) | `kh_diem` đang lấy cả QĐ con gần nhất: chỉ giữ dòng của QĐ gốc (`lv = 0`), vì có QĐ gốc giao thẳng cho Điểm kho. Điểm kho trở xuống không có số của QĐ gốc thì để trống thay cho 0 (`rolled_up`, `all_rows`) | KV I: 500.000 kg / 6.806.250.000 đ. Điểm kho, Kho, Ngăn/Lô: theo câu 1 mục 4 |
| 150 | **Chưa làm**, làm sau #149 | Cùng một QĐ nhưng giá trị kế hoạch đổi theo Đến ngày | QĐ gốc có hiệu lực đến Đến ngày; một đơn giá thống nhất | Thêm điều kiện QĐ có hiệu lực đến Đến ngày vào `qd_loai`, `qd_nhanh`. Đơn giá chỉ lấy bình quân hợp đồng của QĐ gốc (`hd_gia`), bỏ đơn giá theo phiếu nhập (`kh_gia`) | KV I đến 27/12 và 31/12 cùng ra 500.000 kg / 6.806.250.000 đ (QĐ 1500T ngày 25/12). Đến 24/12 chưa tính 1500T |

## 2. Gói B — Xuất, tồn kho

| # | Trạng thái | Việc | Yêu cầu | Cần sửa | Đạt khi |
|---|---|---|---|---|---|
| 152 | **Chưa làm** | Tồn kho đến nay lệch tồn thực, có số âm | Bằng tồn thực trên sổ kho tại Đến ngày, không âm | Tính tồn từ số dư mở sổ + mọi biến động đã duyệt đến Đến ngày (thêm một CTE riêng), thay cho cộng trừ các cột | Khớp sổ kho theo từng năm nhập ở KV I và 3 Điểm kho. Đến 15/12/2026 không còn -33 kg |
| 151 | **Chưa làm**, đi cùng #152 | Đến 31/12/2025 toàn bộ báo cáo = 0 | Tồn cuối năm N-1 = Tồn đầu năm N | Không làm riêng: cách tính của #152 đã gồm số dư mở sổ | KV I đến 31/12/2025: gạo 2025 = 8.600 kg, bằng Tồn đầu năm 2026 |
| 155 | **Chưa làm** | Hỗ trợ Tết của Phúc Lý thừa 10 kg / 98.000 đ (PXK/0938) | Lô không có trong Tồn đầu năm hay Nhập trong năm thì không tính phần xuất vào Gạo 2026 | Trong `mv_rows` đánh dấu lô có số dư mở sổ và năm nhập = năm báo cáo, rồi loại khỏi các cột xuất gạo năm N ở `agg_xuat` | Phúc Lý: 50.000 kg / 675.000.000 đ. KV I: 195.000 kg / 2.632.500.000 đ |

- **#155, số đối chiếu:** sheet ghi tổng 96.000 kg là số cũ, trước khi PXK/2853 sửa từ 1.000 kg thành 100.000 kg.
- **#152 khác md:** `md16:56` tính tồn bằng cộng trừ các cột. Làm theo sheet thì Tồn đầu + Nhập - Xuất có thể không bằng Tồn, và md cần cập nhật.

## 3. Gói C — Hiển thị, Excel

| # | Trạng thái | Việc | Yêu cầu | Cần sửa | Đạt khi |
|---|---|---|---|---|---|
| 153 | **Chưa làm** | Ô số trong Excel là dạng chữ | Kiểu số, định dạng `#,##0` | Đổi thuộc tính thành `net.sf.jasperreports.export.xls.detect.cell.type`, đặt định dạng cho các ô số | SUM, lọc, sắp xếp được trong Excel |
| 154 | **Chưa làm** | Đầu trang bên trái theo đơn vị đang chọn | Theo cấp của người đăng nhập (`md chung:34-42`) | Truyền `FIS_USER_WAREHOUSE_ID` vào khối `DonVi` thay cho `p_OrgUnitId` | `giamsat_luong` chọn KV I hoặc Hà Nam đều ra "CỤC DỰ TRỮ NHÀ NƯỚC / BAN TÀI CHÍNH VÀ QUẢN LÝ HÀNG DỰ TRỮ" |

BC17 (`XNTVT`) có cùng hai lỗi này nhưng chưa có trên sheet. Người làm gói C nên sửa luôn.

## 4. Chờ chị Lương chốt

| Câu | Lỗi | Cần chốt | Đề xuất |
|---|---|---|---|
| 1 | #149 | QĐ gốc 1500T chỉ giao cho KV I, không chia Điểm kho. Từ Điểm kho trở xuống cột Kế hoạch hiện gì? | Hiện "-". Khi đó dòng KV I không bằng tổng các dòng con |
| 2 | #155 | Bỏ 10 kg khỏi cột Hỗ trợ Tết, còn Tồn kho đến nay vẫn theo sổ kho như #152 | Đồng ý. Khi đó tồn không khớp số tồn ghi trong #155 |
| 3 | Chưa có trên sheet | 20 lô gạo 2025 có đơn giá 9.800.000 đ/kg, làm tồn 8.600 kg lên 41,2 tỷ | Lỗi dữ liệu. Chốt đơn giá đúng rồi sửa bằng script riêng |

## 5. Kiểm chung trước khi báo xong

- **Tài khoản:** `giamsat_luong` (Cục), `luong_chicuc1` (Chi cục KV I).
- **Đơn vị:** KV I tách đến Điểm kho; Điểm kho Hà Nam tách đến Ngăn/Lô.
- **Đến ngày:** 31/12/2025, 15/12/2026, 27/12/2026, 31/12/2026.
- **Cách xem:** cả Xem báo cáo và Xuất excel. Các cột ngoài vùng sửa phải giữ nguyên số so với mẫu đang chạy.
