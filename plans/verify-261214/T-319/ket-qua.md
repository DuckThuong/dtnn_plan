# T-319 [D24] BBKK câu báo bảng rỗng — kết quả (15/12/2026)

## Kết luận
Trên DEV, câu "Chưa có hàng để kiểm kê" ĐÃ CÓ SẴN — không cần LEAD chạy thêm script nào cho D24.

## Bằng chứng (SELECT chỉ đọc, DB DEV, 15/12 ~13:45)
- BBKK, lưới `STOCKTAKE_RESULT`: `MIN_ROWS=1`, `STATUS=1`.
- Luật `ACTION_POLICY` chứa `minRowsMessages` trên ô DOC_NO (`DOC_TYPE_FIELD_ID=12473`): `DOC_FIELD_RULE_ID=14164`, `STATUS=1`,
  `APPLY_WHEN = DIRECTION = 'IMPORT'`, `CREATED_BY = bbkk-to-kk-thieu-dong-261214` (tạo 14/12 13:33).
- `RULE_PARAM`: `{"minRowsMessages":{"STOCKTAKE_RESULT":"Chưa có hàng để kiểm kê","STOCKTAKE_TEAM":"Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký."}}`
- Câu khớp docs: `docs/business/.../quyet-dinh/chi-cuc-bb-kk.md:78` (vòng 47, R04).

## Vì sao không cần script mới
- `update-nhap-hang-261126b-bbkk-cau-bao-bang-rong.sql` có điều kiện `NOT EXISTS` (đã có luật `minRowsMessages` ở BBKK thì thêm 0 dòng).
  DEV hiện đã có luật ⇒ chạy script này = 0 dòng, vô hại nhưng thừa.
- Luật hiện có do `update-nhap-hang-261214-bbkk-to-kiem-ke-thieu-dong.sql` (tag `bbkk-to-kk-thieu-dong-261214`) tạo; script đó gộp cả 2 câu.
- Không viết script mới / ROLLBACK mới. ROLLBACK của luật hiện có nằm trong script 261214.

## Test
- `./gradlew :config-engine-service:test --tests "*GridMinRowsMessagesTest"` → 3/3 đạt (xml 13:48, 0 failures/errors).

## Chưa kiểm được (nói rõ)
- E2E local trên giao diện: BE 8104 và FE 4400 hiện KHÔNG chạy trên máy, cần đăng nhập SSO — chưa làm.
- Chưa biết LEAD đã gọi `PUT /category/api/doc-type/refresh-cache` sau script 261214 hay chưa — tôi không xác minh được. Nếu chưa, cần gọi 1 lần.
- Không có test tự động đặt tên theo AC-1 cho riêng ca "BBKK bảng rỗng → câu báo" (chỉ test đọc câu từ luật).

## Đề xuất cho LEAD
1. Xác nhận đã refresh-cache sau 14/12 13:33 (hoặc gọi lại).
2. Cho phép tôi chạy E2E local (khởi động BE+FE, SSO): lưu BBKK bảng rỗng → kỳ vọng báo "Chưa có hàng để kiểm kê". Hoặc nhận kết quả này là đủ cho D24.
