# BÁO CÁO T-237 — PM-2064 FE: node Nhập hàng vào kho, nhánh Vật tư chỉ có 1 PNK thì tự mở phiếu đó

Ngày 14/12/2026. Làm qua việc con T-243 (đã duyệt); leader chạy lại kiểm tra.
Căn cứ: `docs/business/docs/nhap-hang/nhap-hang/quan-ly-nhap-kho/nhap-hang-vao-kho.md:14` (BA chốt vòng 42/49/55).
**Không commit, không ghi DEV.**

## Thay đổi (repo `code/fe-angular`, nhánh `thuongtd6/feat/update-qlnh`)

Thư mục `projects/dtnn/src/app/features/document-dynamic/pages/dynamic-document-workspace/`:

| Tệp | Trạng thái | Nội dung |
|---|---|---|
| `dynamic-document-workspace.component.ts` | M (+36/−2) | `syncSerialReceipt`: sau khi nạp `importSerialApi.vouchers` thì gọi `autoOpenSoleSerialVoucher`. Hàm mới này gọi `openSerialVoucher(rows[0])` (đường chọn dòng sẵn có, chỉ nạp form, không lưu) khi: chiều nhập, đúng 1 phiếu, form chưa có Số phiếu nhập kho, màn vẫn đúng loại chứng từ. `serialAutoOpenKey` (`soQĐ|soPhiếu`) chặn mở lặp; xoá khi form đã có Số phiếu. |
| `dynamic-document-workspace-single-pnk-auto-open.spec.ts` | mới (untracked) | 6 test: AC-1 ×3 (1 PNK tự mở; không mở lặp; đã có Số phiếu thì không mở lại), AC-2 ×3 (2 PNK PNK/0008 + PNK/0014 giữ lưới, chưa chọn; 0 PNK; chiều xuất 1 phiếu). |

Từ 2 phiếu trở lên, 0 phiếu, chiều xuất, hoặc đã chọn phiếu ⇒ giữ hành vi cũ. Không đổi màn khác.

## Kết quả theo AC

| AC | Kết quả |
|---|---|
| AC-1 | Code + spec đạt (3 test). Spec mock `openSerialVoucher` nên chứng minh "tự chọn phiếu"; phần "vùng serial hiện serial đã nhập" dựa vào `openSerialVoucher` sẵn có (cùng đường khi bấm chọn dòng). Kiểm UI ca 1 PNK: **chưa làm được** (xem AC-3). |
| AC-2 | Spec đạt (3 test). Kiểm UI thật đạt (xem AC-3). |
| AC-3 | Ca ≥2 PNK: đạt, có ảnh. Ca 1 PNK: đã xác định nhánh, chưa chạy UI vì thiếu tài khoản. |
| AC-4 | tsc sạch; Biome 0 lỗi; Karma tệp đổi sạch; Karma toàn bộ 1 FAILED có sẵn, không liên quan (chi tiết dưới). |

## AC-4 — kiểm tra (leader chạy lại 14/12)

| Lệnh | Kết quả |
|---|---|
| `npx tsc -p projects/dtnn/tsconfig.spec.json --noEmit` | exit 0 |
| `npx biome lint dynamic-document-workspace.component.ts` | 0 lỗi, 74 cảnh báo cũ của tệp (thành viên rà: không dòng nào ở đoạn sửa). Biome bỏ qua `*.spec.ts` theo cấu hình repo. |
| `ng test --include=...single-pnk-auto-open.spec.ts` | TOTAL: 6 SUCCESS |
| `ng test --include=...dynamic-document-workspace.component.spec.ts` | TOTAL: 132 SUCCESS (tệp này không đổi) |
| Karma toàn bộ (thành viên chạy) | TOTAL: 1 FAILED, 7085 SUCCESS |
| `ng test --include=.../dynamic-param-field.component.spec.ts` (leader) | TOTAL: 1 FAILED, 22 SUCCESS — tệp này không bị sửa (`git status` sạch) ⇒ fail có sẵn, không do thay đổi này. Lỗi: so độ rộng pixel ("Expected 16.74 to be 18", "Expected 83.7 to be 90"), màn báo cáo. |

## AC-3 — kiểm local (FE :4400 + BE DEV, chỉ đọc)

**Ca ≥2 PNK — đạt.** Quyết định `15/QĐ-CC-KV3` (Vật tư / Điều chuyển nội bộ), tài khoản `luong_chicuc3` (Chi cục KV III):
- Bấm node 5 "Nhập hàng vào kho": lưới có đúng 2 PNK `PNK/0008/2026/CC-KV3`, `PNK/0014/2026/CC-KV3`; badge "Chưa chọn phiếu"; dòng nhắc "Chọn một phiếu nhập kho ở danh sách trên để nhập serial."; Tải file mẫu / Nhập từ Excel / Lưu bị khoá.
- F5: giữ nguyên, không tự chọn phiếu. Mạng chỉ GET (`import-serial/vouchers`, `render`, `decision-tree`).
- Ảnh: `ca-A-2pnk-vao-man.png` (leader đã xem, khớp mô tả), `ca-A-2pnk-f5.png`.
- Đối chiếu DEV trước khi sửa (`plans/verify-261214/PM-2064/B-mo-tu-cay-QD/B2-node-5.txt`, `B3-F5-node-5.txt`, `B6-node-5-lai.txt`; dữ liệu `sql-du-lieu.sql`: NHVK/0146 → PNK/0008, NHVK/0147 → PNK/0014): cùng nhánh, cùng lưới 2 dòng + "Chưa chọn phiếu" ⇒ ca ≥2 PNK không đổi hành vi so với bản DEV.

**Ca 1 PNK — chưa kiểm được trên giao diện.**
- Nhánh Vật tư có đúng 1 PNK trên DB DEV (thành viên tra): `1535/QĐ-CC-HN` (PNK/2404/2026/CC-HN), `1502/QĐ-CC-HN`, `1262/QĐ-CC-HN`, `1360/QĐ-CC-HN`, `01/QĐ-CC-HN` — đều thuộc Chi cục KV I (Hà Nội).
- Tài khoản đã thử: `admin_dtnn` (cấp Cục — node NHVK của nhánh Chi cục không mở), `luong_chicuc3`, `thuong_test` (KV III — không thấy / "không có quyền"), `luong_totruong` (không thấy). Chưa có tài khoản Chi cục KV I.
- KV III không có quyết định Vật tư nào đúng 1 PNK đã duyệt (`20/QĐ-CC-KV3` có 1 PNK nhưng là Lương thực, không có node Nhập hàng vào kho).
- **Cần để chạy nốt:** một tài khoản Chi cục KV I, hoặc một nhánh Vật tư 1 PNK thuộc KV III.

## Ghi chú ngoài phạm vi
- Bản NHVK đã lập mở bằng URL trực tiếp, lần tải đầu ô Mặt hàng hiện "28" (id) rồi mới đổi thành tên hàng — không thuộc việc này, chưa xử lý.
