# D9 — E2E giao diện: node Chi cục của nhánh ĐCNB (LEAD, 17/12/2026)

Mã đã có ở BE `2241af082` (nhánh `thuongtd6/feat/update-qlnh`). Căn cứ: `0-thiet-ke-tong-quan.md:142, 403`.

**Luật:** ĐCNB trong 1 Chi cục, node Chi cục = **Đơn vị ban hành** của QĐ điều chuyển nội bộ Chi cục, chỉ áp cho nhánh **mở mới**; nhánh đã mở giữ Chi cục trên mã nhánh. Giữa các Chi cục: node = dòng **Đến** của QĐ Cục.

## Chia việc: 2 thành viên làm song song, trưởng nhóm gom kết quả
| Người | Ca | Dữ liệu | Kỳ vọng |
|---|---|---|---|
| Thành viên 1 | A. LT·Muối, QĐ tự tạo, Đơn vị ban hành = Chi cục X, lưới có điểm kho của X | tự tạo, Dự thảo | `BRANCH_KEY` = `<id>:<X>`, cây hiện node X |
| | B. Như A nhưng lưới CHỈ có điểm kho của Chi cục Y (nếu form cho lưu; không cho thì ghi câu chặn) | tự tạo, Dự thảo | node X, không phải Y |
| | C. Sửa Đơn vị ban hành của bản A sang Chi cục khác rồi Lưu | bản A | mã nhánh đổi theo, không bị chặn |
| Thành viên 2 | D. Như A, hình thức Vật tư | tự tạo, Dự thảo | như A |
| | E. Nhánh đã mở có sẵn: 36097 (LT), 22220 (Vật tư), 11243 (mã nhánh giữ Chi cục 205 đã ngừng) | CHỈ ĐỌC | node và chứng từ trong nhánh như trước; 11243 vẫn là 205 |
| | F. Giữa các Chi cục: 35486, 18673 | CHỈ ĐỌC | nhánh chỉ theo dòng Đến |

## Ràng buộc
- FE :4400 + BE local. BE chạy từ **bản jar sao chép ở cổng riêng** (cách nhóm 2 làm ở cổng 8114), không chạy `bootRun` từ `build/classes` chung.
- Chỉ ghi trên bản tự tạo. Không Gửi trình / Phê duyệt / Bắt đầu thực hiện trên dữ liệu có sẵn. Xong thì xoá bản tự tạo và ghi id.
- Mỗi ca ghi ĐẠT / KHÔNG ĐẠT kèm DOM hoặc response và `BRANCH_KEY` đọc từ DB. Không lưu token vào log.
- Kết quả: `plans/T-435/d9-ket-qua.md`. KHÔNG ĐẠT thì báo LEAD ngay, không tự sửa mã.
