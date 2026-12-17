# Câu hỏi xác nhận nghiệp vụ Xuất hàng (09/12/2026)

Gửi: ThuDT62

Phát sinh khi đối chiếu docs `main` `03f5cd54` (08/12) với code nhập hàng; các điểm dưới đây chạm sang md xuất hàng. Đường dẫn md tính từ `docs/business/docs/`.

**1. [Q-17.1] Nút Tải file ở popup Xem văn bản (đã hỏi cả SaCTM)**
- Câu hỏi: md xuất và md nhập đang ghi ngược nhau:
  - `xuat-hang/0-thiet-ke-tong-quan.md:397`: mọi chứng từ xuất có nút Tải file ở popup Xem văn bản, "Phân hệ Nhập hàng không có nút này".
  - `nhap-hang/_quy-uoc/quy-uoc-ql-nk.md:364` (SaCTM): chỉ nhập hàng có, xuất hàng dùng nút Tải xuống ở popup PDF riêng.
  
  Hiện code có nút ở cả hai phân hệ. Nhờ thống nhất với SaCTM bản nào đúng.
- Trả lời:

**2. [Q-6.3b] Đơn vị tích lượng kho**
- Câu hỏi: `xuat-hang/0-thiet-ke-tong-quan.md:408` còn ghi "(tấn)" cho tích lượng kho. md nhập hàng đã chốt đổi sang kg (giá trị ×1000) ngày 08/12, và `xuat-hang/phieu-xuat-kho/phieu-xuat-kho.md:338` đã ghi kg. Nhờ sửa dòng 408 sang kg.
- Trả lời:

**3. [Q-9.2] Ngày phê duyệt của Bảng kê cân hàng xuất khi trình duyệt bên ngoài**
- Câu hỏi: Bảng kê cân hàng xuất khi trình duyệt bên ngoài hiện bị chặn nếu Ngày phê duyệt < Ngày lập (luật dùng chung với chiều nhập). Bên xuất có muốn ràng buộc này không?
- Trả lời:
