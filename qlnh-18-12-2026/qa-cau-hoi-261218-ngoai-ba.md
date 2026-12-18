# Câu hỏi ngoài BA — Quản lý nhập hàng, 18/12/2026

Cộng dồn từ `plan and other/qlnh-16-12-2026/qa-cau-hoi-261217-ngoai-ba.md`. Câu dưới đây không thuộc nghiệp vụ nên không gửi BA. Code đang chạy theo cách tạm ghi ở cột *Hiện trạng code*, nên câu này không chặn việc dev.

## 1. Gửi SA / người phụ trách hệ thống Quản trị hệ thống

| Mã | Câu hỏi | Căn cứ | Hiện trạng code | Trả lời |
|---|---|---|---|---|
| Q88 | BA đã chốt ngày 17/12 và 18/12 các điểm sau. (1) **Quyền thao tác** trên kho của một Chi cục = chức năng thao tác (nhập hàng / lưu kho) cấp ở Quản trị hệ thống **∩** phạm vi Xem ở màn Phân quyền kho. (2) **Quản trị kho** = user cấp Chi cục có chức năng *Đổi người ký* ở Quản trị hệ thống (vòng 95 R02). (3) Quản trị kho chỉ đổi người ký chứng từ có kho thuộc phạm vi Xem của chính user (vòng 96 R01). Phân hệ nhập hàng đọc 2 chức năng *thao tác nhập hàng / lưu kho* và *Đổi người ký* của một user qua **bảng hoặc API nào** của Quản trị hệ thống? Có mã chức năng cố định để cấu hình không? | `Q&A/ba-reply-261217-1300-…:23, 45`; tong-quan:593, 601; quy-uoc:93, 97 (vòng 95 R02, 96 R01) | Coi mọi user là **có** chức năng. Quyền chỉ xét theo `WAREHOUSE_PERMISSION.CAN_VIEW` (`DocBranchUserScope`). Theo task #15: viết sẵn một cổng (interface) cho vế "chức năng Quản trị hệ thống", mặc định trả "có"; khi có nguồn thì chỉ cần viết lớp nối và bật cấu hình |  |

## 2. Đã đóng

| Mã | Nội dung | Lý do đóng |
|---|---|---|
| Q11 | `SYNC_CONTRACT_GOODS.GOODS_ID` trên DEV chứa mã của hệ thống hợp đồng, không phải `GOODS` nội bộ | BA chốt ngày 17/12: sửa gốc ở bước đồng bộ (`ba-reply-261217-1300:19, 44`). Anh chốt ngày 18/12: nhóm mình làm (task D15, `task-ton-dong-261218.md` (A) #24). Không gửi bên đồng bộ hợp đồng nữa |
