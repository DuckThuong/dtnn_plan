# BÁO CÁO T-243 — PM-2064 FE: nhánh Vật tư chỉ có 1 PNK thì tự mở phiếu đó

Căn cứ: `docs/business/.../nhap-hang-vao-kho.md:14` (BA chốt vòng 49 R02: "nhánh chỉ có 1 phiếu thì mở thẳng phiếu đó").
Không commit, không ghi DEV (chỉ GET / POST tìm kiếm khi kiểm local).

## Code (2 tệp, cùng thư mục `projects/dtnn/src/app/features/document-dynamic/pages/dynamic-document-workspace/`)

- `dynamic-document-workspace.component.ts`
  - `syncSerialReceipt`: sau khi nạp danh sách PNK của nhánh (`importSerialApi.vouchers`) gọi `autoOpenSoleSerialVoucher(...)`.
  - `autoOpenSoleSerialVoucher` (mới): tự gọi `openSerialVoucher(phiếu duy nhất)` khi **chiều nhập**, **đúng 1 phiếu**, **chưa có Số phiếu nhập kho trên form**, và màn vẫn đang là đúng loại chứng từ.
  - `serialAutoOpenKey` (mới): khoá `soQĐ|soPhiếu` chặn vòng lặp nếu mở xong mà Số phiếu vẫn chưa có; được xoá khi form đã có Số phiếu.
  - Từ 2 phiếu, 0 phiếu, chiều xuất, hoặc đã chọn phiếu (F5 bản đã lưu) ⇒ giữ nguyên hành vi cũ.
- `dynamic-document-workspace.component.spec.ts`: describe mới `T-243 PM-2064` — 6 test (AC-1 ×3, AC-2 ×3).

## AC

| AC | Kết quả |
|---|---|
| AC-1 | Spec: 1 PNK, chưa chọn ⇒ `openSerialVoucher` gọi đúng 1 lần với phiếu đó; mở lại không lặp; đã có Số phiếu ⇒ không mở lại. **Kiểm local ca 1 PNK: CHƯA kiểm được** (xem AC-3). |
| AC-2 | Spec: 2 PNK (PNK/0008 + PNK/0014) ⇒ lưới 2 dòng, `serialVoucherNo` rỗng, không tự mở; 0 PNK và chiều xuất 1 phiếu ⇒ không tự mở. |
| AC-3 | Ca ≥2 PNK đã kiểm thật (xem dưới). Ca 1 PNK: chưa kiểm được. |
| AC-4 | tsc: sạch (exit 0, `tsc -p projects/dtnn/tsconfig.spec.json --noEmit`). Biome lint: 0 lỗi; 74 cảnh báo cũ của tệp, không dòng nào nằm ở đoạn đã sửa (dòng 745, 12112–12154). Karma tệp workspace: 138/138 SUCCESS. Karma toàn bộ: **TOTAL 1 FAILED, 7085 SUCCESS (7086)**. |

### Karma — 1 FAILED
`dynamic-param-field.component.spec.ts:245-246` (màn báo cáo): "Expected 16.74 to be 18", "Expected 83.7 to be 90" — so độ rộng pixel, không liên quan tệp đã đổi. [Inference] fail sẵn có / phụ thuộc môi trường trình duyệt; tôi chưa chạy lại trên bản gốc để xác nhận.

## AC-3 — kiểm local (FE :4400 + BE DEV, chỉ đọc)

Ca ≥2 PNK — quyết định `15/QĐ-CC-KV3` (Vật tư / Điều chuyển nội bộ, tài khoản `luong_chicuc3` Chi cục KV III):
- Bấm node 5 "Nhập hàng vào kho": lưới Vùng 1 có đúng 2 PNK `PNK/0008/2026/CC-KV3`, `PNK/0014/2026/CC-KV3` (4 PNK khác còn Dự thảo nên không hiện); chưa chọn phiếu; badge "Chưa chọn phiếu"; dòng nhắc "Chọn một phiếu nhập kho ở danh sách trên để nhập serial."; Tải file mẫu / Nhập từ Excel / Lưu bị khoá.
- F5: giữ nguyên, không tự chọn phiếu. Mạng sau F5 chỉ GET (`import-serial/vouchers`, `render`, `decision-tree`). Không lỗi console ở màn này.
- Ảnh: `ca-A-2pnk-vao-man.png`, `ca-A-2pnk-f5.png` (cùng thư mục báo cáo).

Ca 1 PNK — **chưa kiểm được trên giao diện**:
- DB DEV có nhánh Vật tư đúng 1 PNK: `1535/QĐ-CC-HN` (PNK/2404/2026/CC-HN), `1502/QĐ-CC-HN`, `1262/QĐ-CC-HN`, `1360/QĐ-CC-HN`, `01/QĐ-CC-HN` — đều thuộc Chi cục KV I (Hà Nội).
- Tài khoản có trong bi-mat.env: `admin_dtnn` (thuộc Cục — bấm node NHVK của nhánh Chi cục không mở), `luong_chicuc3`/`thuong_test` (KV III — không thấy / báo "không có quyền"), `luong_totruong` (không thấy). Không có tài khoản Chi cục KV I kèm mật khẩu.
- KV3 không có quyết định Vật tư nào đúng 1 PNK đã duyệt (`20/QĐ-CC-KV3` có 1 PNK nhưng là Lương thực, cây không có node Nhập hàng vào kho).
- **Cần:** tài khoản Chi cục KV I (hoặc một nhánh Vật tư 1 PNK thuộc KV3) để chạy nốt ca này — hành vi ca 1 PNK hiện mới được chứng minh bằng spec.

## Lưu ý
- Ghi chú ngoài phạm vi: bản NHVK đã lập mở bằng URL trực tiếp lần tải đầu hiện ô Mặt hàng là "28" (id) trước khi đổi thành tên hàng — không thuộc T-243.
- Thư mục làm việc riêng `.aat/wt/dev-qlnh-t-243-1bz36` không tồn tại; tôi sửa thẳng trong thư mục chung `code/fe-angular` theo hướng dẫn nhận việc. Tệp spec/ts này cũng là tệp T-237 (SL-DEV-GROUP-1) đang chạm — đã dùng sửa theo đoạn, không đụng phần khác.
