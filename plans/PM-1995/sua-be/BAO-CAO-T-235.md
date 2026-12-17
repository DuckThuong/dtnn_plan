# T-235 — PM-1995 BE: DocFieldPolicyService tính lại ô ALWAYS + SOURCE_VALUE() khi SỬA

Ngày 11/12/2026. Chưa commit, chưa ghi DEV.

## Thay đổi
`config-engine-service/.../service/validation/DocFieldPolicyService.java`
- Đọc thêm ACTION_POLICY `sourceRefreshOnParentChange` (tái dùng bộ chọn luật của `sourceBlankEditable` qua `policyKeys`).
- `dropReadonlyFields`: khi SỬA và ô khai trong `sourceRefreshOnParentChange` + `SOURCE_VALUE()` + đang khoá ⇒ `refreshFromSource`:
  bỏ giá trị client gửi, tính lại từ nguồn theo ô cha client vừa gửi (ctx = đã lưu + vừa gửi).
  Nguồn trống / nhiều dòng / lỗi (mọi `RuntimeException`) ⇒ key vắng mặt ⇒ `upsertAttrs` giữ giá trị đã lưu; không ném lỗi.
- Ô KHÔNG khai trong policy: nhánh cũ giữ nguyên (sửa ⇒ bỏ giá trị client, giữ đã lưu).
- Tạo mới: không đổi.

Test mới: `DocSourceRefreshOnEditPolicyTest` (ac1_, ac2_ x3, ac3_ x2 …).

## Giới hạn / lưu ý
- Tính lại mỗi lần sửa có khai policy, không so ô cha cũ/mới. Ô cha không đổi thì nguồn trả cùng giá trị, trừ khi nguồn đã đổi sau khi lưu.
- Dòng luật ACTION_POLICY cho BBXNKL nằm ở script DB có sẵn `update-nhap-hang-261211-bbxnkl-chuc-vu-ben-a.sql` (chưa chạy trên DEV; việc này không ghi DEV).
- Thư mục làm việc dùng chung: ghế khác (T-232) đã mở rộng `refreshesFromSource` sang cả khoá theo điều kiện (`'TRUE'`) và thêm test vào cùng tệp test.

## AC-4 — kết quả chạy
- Lần chạy đầy đủ `:config-engine-service:test` trước khi ghế khác sửa chung tệp: 3203 test, 0 fail, 0 error, 68 skipped (đọc từ XML `build/test-results/test`).
- Lần chạy sau khi tệp bị mở rộng: 3206 test, 1 fail — `readonlyTrueExpressionIsRefreshedFromSourceOnEdit` (test của T-232, không phải AC-1..3). Các test AC-1..3 của T-235 đều pass.
- Quét tĩnh `docs/security/t-103/scan.js` trên `DocFieldPolicyService.java`: còn 1 phát hiện `java:S3776` ở `applyDefaults` (có sẵn từ commit e59832b0, không phải do T-235); S135 do tôi gây ra đã sửa. Tệp test không quét được (tool dùng git blame, tệp chưa có trong HEAD).
