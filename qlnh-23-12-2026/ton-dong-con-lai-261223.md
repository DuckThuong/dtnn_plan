# Tồn đọng còn lại QLNH — 23/12/2026 (~15:30)

Chỉ gồm việc **còn thiếu**, **chưa xử lý được** và **đã gỡ chặn**. Task code xong + E2E đạt (chờ deploy) không liệt kê.
Nguồn: `task-ton-dong-261223.md`, báo cáo LinhDt101 `ket-qua-linhdt-261223 (1).md` (13:20), DB DEV, code sau khi pull LinhDt101
(`:config-engine-service:test` 3807/0, `:inventory-service:test` 1665/0).

## 1. Đã gỡ chặn — làm được ngay

| # | Việc | Người | Còn thiếu gì | Nguyên nhân chưa xong | Bước tiếp |
|---|---|---|---|---|---|
| 29 ① | LK-113: Thẻ KK Dự thảo chỉ người tạo được Sửa · Xóa (cả Xóa hàng loạt) | LinhDt101 | Chưa code. BE `StockCardServiceImpl` update / delete / deleteStockCards chưa kiểm người tạo; FE `stock-card-list` / `detail` chưa ẩn nút | LinhDt dừng hỏi BA vì prototype `canEdit = DuThao` (ai cũng sửa). V108 ghi *"Prototype: chưa — quyền Sửa · Xóa thẻ kiểm kê Dự thảo của người khác"* ⇒ md đã chốt | Làm theo md (`the-kiem-ke:49, 56`), không hỏi BA |
| 31 | LNK-PNK: PNK in Lệnh Đã duyệt gần nhất; hạn lệnh chỉ Chờ duyệt / Đã duyệt; PNK lưu số / ngày Lệnh lúc Đã duyệt; chặn Hủy Lệnh | LinhDt101 | Chưa làm ① ② ③ | LinhDt dừng hỏi BA vì prototype lấy lệnh đầu tiên chưa Hủy (gồm Dự thảo). V105 ghi *"Prototype: chưa"* ⇒ theo md | Làm theo md (V105 R01/R02, V112 R02) |
| 34 ② | Câu báo bảng BBGN rỗng | LinhDt101 | Rule 11823 vẫn câu cũ *"Chưa có Phiếu nhập kho Đã duyệt của lô và số hợp đồng đã chọn — chưa lập được…"* | LinhDt dừng hỏi BA vì prototype *"Vui lòng thêm ít nhất một dòng hàng hóa."*; md `bbgn:113` (V106 T02) đã chốt câu | Sửa `minRowsMessages.GOODS` = *"Chưa có Phiếu nhập kho Đã duyệt cho lô × hợp đồng này."* |

## 2. Xử lý còn thiếu

| # | Việc | Người | Còn thiếu gì | Nguyên nhân | Bước tiếp |
|---|---|---|---|---|---|
| 32 | NGAY-115: ràng buộc Ngày lập / Ngày kết thúc / Đến ngày | LinhDt101 | E2E BKPN, BBGN (LNK 36815, BBĐC 29260 đã ĐẠT). Script ở `E:\DTNN\database`, chưa vào `db/` của repo | Thiếu dữ liệu thử phù hợp BKPN, BBGN | Tìm / tạo dữ liệu rồi E2E; chuyển script vào repo |
| 33 | SL-116: số lẻ theo ĐVT | LinhDt101 | ĐVT `-` (dòng giữ chỗ) chưa khai `UNIT_QTY_SCALE`; script chưa vào repo | Script khai 30/31 ĐVT | Bổ sung `-` = 0 nếu cần; chuyển script vào repo |
| 18 | D23: lô 311 tồn ở hàng cha 1503 | LinhDt101 | Chưa kiểm lại | [Unverified] có thể đã nằm trong issue 27 (BE `442a17bbf` + dọn hàng cấp cha), chưa SELECT xác nhận | SELECT lô 311 trên DEV; còn thì làm script riêng |
| 10 | VR-UI (D5, D21, D48) | LinhDt101 | Chưa bấm trên giao diện | Mới đạt qua API; ưu tiên thấp | E2E giao diện |
| 22 | BBBGK-SOQD: Số QĐ BBBGK nhận văn bản cấp Cục gốc | LinhDt101 | Chưa E2E 2 nhánh | Ưu tiên thấp | E2E 2 nhánh |

## 3. Chưa xử lý được (bị chặn) / chưa làm

| # | Việc | Người | Tình trạng | Nguyên nhân | Cần gì để gỡ |
|---|---|---|---|---|---|
| 21 | CHAN-DI phía Quản trị kho Chi cục đi | Anh | Chưa E2E được | Không phải lỗi code. DEV không có cán bộ CC-DN có quyền ở Điểm kho Hòa Vang + vai PRESERV_TECH / SITE_HEAD; không có tài khoản Quản trị kho CC-DN (`plans/CHANDI-DI-261223/`) | Phân quyền kho + vai ký cho cán bộ CC-DN; 1 tài khoản Quản trị kho CC-DN |
| 15 | D58 + V94/V95/V96: quyền thao tác / Quản trị kho | Anh | Chưa làm | Chưa rõ nguồn chức năng thao tác và *Đổi người ký* ở QTHT | SA trả lời Q88 (`cau-hoi-261223.md`) |
| 30 | CHOT-THANG: chốt tháng theo ngày nghiệp vụ, áp cả Lưu kho | LinhDt101 | Chưa làm | Chờ BA trả lời câu LK-1 (Thẻ kho tính theo kỳ thẻ hay ngày nào) | BA trả lời LK-1 |
| 14 | D4-E2E: BBĐC / BBGN hình thức khác, người lập trùng cấp cuối | LinhDt101 | Chưa E2E | Cần dữ liệu sạch | Chuẩn bị dữ liệu |
| 17 | D60: tồn theo lô 1483 | LinhDt101 | Không chạy được | Chặn bởi #23: màn Thẻ lô trả 0 thẻ cho mọi lô LT / Muối do mã loại hàng cũ | Xong #23 rồi E2E lại lô 1483 |
| 23 | CAT: di trú mã loại hàng `01/02/04` | LinhDt101 | Chưa làm | Chưa tới lượt; đang chặn #17 | Làm script di trú mã |
| 24 | D15: sửa bước đồng bộ `SYNC_CONTRACT_GOODS → GOODS` | LinhDt101 | Chưa làm | Chưa tới lượt | Sửa job đồng bộ + script bù |
| 13 | D62-a: 5 mẫu Jasper + bản in PNK không còn Nợ / Có | LinhDt101 | Chưa làm | Cần quyền MinIO để đọc mẫu | Cấp quyền MinIO |
| 20 | D34: bảng rút gọn tên sheet > 31 ký tự | LinhDt101 | Chưa gửi | Script menu đã chạy DEV; còn soạn bảng gửi BA | Soạn bảng, gửi BA |

## Đã đóng sau khi lập file

| # | Việc | Kết luận |
|---|---|---|
| PM-2586 | Người lập không có quyền Xem kho có mở được cây / chứng từ mình lập | **Đóng theo md, không sửa** (anh chốt 23/12): luật "người lập luôn thấy" thuộc lớp trạng thái, không vượt phạm vi kho (`quy-uoc-ql-nk.md:297-305`, `0-thiet-ke-tong-quan.md:595`) |

## Việc lẻ

| Việc | Nguyên nhân | Bước tiếp |
|---|---|---|
| Xoá QĐ thử 38301 `407/QĐ-CDTNN` (Dự thảo, admin_dtnn, tạo 18/12 cho ca ⓐ #2 đã bỏ) | API trả 400 `businessMinutes.policy.readOnly`: QĐ nhập hàng chỉ sửa / xoá từ màn Căn cứ quản lý hàng (header `X-Doc-Screen`) | Xoá tay ở màn Căn cứ quản lý hàng |
