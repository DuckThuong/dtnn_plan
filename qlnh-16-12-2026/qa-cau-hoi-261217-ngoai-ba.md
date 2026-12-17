# Câu hỏi ngoài BA — Quản lý nhập hàng, 17/12/2026

Hai câu dưới đây không thuộc nghiệp vụ, không gửi BA. Không câu nào chặn việc dev: code đang chạy theo cách tạm ghi ở cột Hiện trạng.

## 1. Gửi người phụ trách hệ thống Quản trị hệ thống

| Mã | Câu hỏi | Căn cứ | Hiện trạng code | Trả lời |
|---|---|---|---|---|
| Q88 | Docs chốt: quyền **thao tác** trên kho của một Chi cục do hệ thống Quản trị hệ thống cấp; màn Phân quyền kho chỉ còn cờ Xem; quyền cấp ở nút Cục không kế thừa xuống Chi cục (vòng 88 R01). Quản trị hệ thống thể hiện "user X có quyền thao tác trên kho của Chi cục Y" bằng thiết lập nào, và phân hệ nhập hàng đọc thiết lập đó qua bảng / API nào? | tong-quan:595, 601; `he-thong/phan-quyen-kho.md`:50, 56 | Tạm coi quyền Xem (`WAREHOUSE_PERMISSION.CAN_VIEW`) gán ở Chi cục hoặc kho con của nó là quyền thao tác (`DocBranchUserScope`) |  |

## 2. Gửi bên làm đồng bộ hợp đồng (chỉ gửi khi cần xác nhận)

| Mã | Câu hỏi | Căn cứ | Hiện trạng code | Trả lời |
|---|---|---|---|---|
| Q11 | `SYNC_CONTRACT_GOODS.GOODS_ID` theo thiết kế trỏ `GOODS` nội bộ (chú thích cột: "Tên hàng -> GOODS"). Trên DEV cột này đang chứa mã của hệ thống hợp đồng (2.277 dòng, chỉ 1 dòng trùng id `GOODS`). Hệ thống hợp đồng thật có trả `goodsId` theo danh mục hàng của DTNN không? Nếu không thì bước đồng bộ ánh xạ sang `GOODS` bằng gì? (Bảng không có mã hàng nguồn, chỉ có tên hàng ghi trên hợp đồng.) | Chú thích cột `SYNC_CONTRACT_GOODS.GOODS_ID`; SOURCE_REF DOC_TYPE_FIELD 34460/34463 (BBĐC đơn giá gia quyền) | SOURCE_REF giữ nguyên theo thiết kế; dev sửa `GOODS_ID` của các hợp đồng test trên DEV để test BBĐC |  |
