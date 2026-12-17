# T-251 — Node "Nhập hàng vào kho" in đậm khi đã có dữ liệu (con của T-248)

Ngày 14/12/2026 · nhánh `thuongtd6/feat/update-qlnh` (fe-angular) · KHÔNG commit, KHÔNG ghi DEV.

## 1. Nguyên nhân & sửa
- In đậm = class `is-doc-filled` (`process-tree.component.ts:97`: `(node.docGroup && hasChildren) || !!node.filled`).
- `serialReceiptNode` (`store/import-tree-doc-nodes.ts`) không truyền `filled` ⇒ node NHVK Hoàn thành vẫn chữ thường. `makeNode` đã nhận `filled` (mẫu `import-tree-branch-nodes.ts:253-256`).
- Sửa: `filled: badge !== null` (badge chỉ có khi Đang nhập / Hoàn thành; `null` khi không có phiếu hoặc mọi phiếu đã hủy).
- GIỮ `hasRecord:false, recordId:null` trong meta ⇒ bấm node vẫn mode `add` (PM-2064 / T-237 không đổi).

## 2. Diff
Tệp sửa: `projects/dtnn/src/app/components/process-tree/store/import-tree-doc-nodes.ts` (+2 dòng)
```diff
       label: step.label,
       badge,
+      // Có badge Đang nhập / Hoàn thành = đã có dữ liệu NHVK ⇒ tên node in đậm (is-doc-filled) như node có bản ghi; chưa có thì giữ kiểu cũ
+      filled: badge !== null,
       navigable: true,
       stepKey: step.stepKey,
```
Tệp mới: `.../store/import-tree.store.nhvk-node-dam.spec.ts` (6 test; mẫu `peer-roots-nhvk.spec`).
Không đụng tệp nào khác của T-251 (các tệp M khác trong working tree từ trước thuộc việc khác).

## 3. Bảng AC → bằng chứng
| AC | Bằng chứng |
|---|---|
| AC-1 (badge Hoàn thành / Đang nhập ⇒ in đậm) | Spec: `AC-1 Hoàn thành`, `AC-1 Đang nhập`, `AC-1 Đang nhập do serial Hủy theo phiếu` ⇒ `filled === true`. Local: `anh/cay-truoc-VT.png` (node 5 chữ thường) → `anh/cay-sau-VT.png` (node 5 đậm đỏ như LNK/TBGH/PNK). DOM: trước `wf-tree-item wf-tree-item--level-1`, sau `... is-doc-filled`. Nhánh 15/QĐ-CC-KV3 (Vật tư · ĐCNB, id 37675, treeRoot 37570), badge "Hoàn thành". Cùng kết quả khi mở từ 12/QĐ-CC-KV3 và 390/QĐ-CDTNN (`cay-sau-VT-12QCCKV3.png`, `cay-sau-VT-390QCDTNN.png`). |
| AC-2 (chưa có dữ liệu ⇒ kiểu cũ; bấm vẫn mở màn NHVK) | Spec: `AC-2 không có phiếu` (badge null, `filled` falsy, `activate` ⇒ `open` NHVK, `addNodeId` = id node ⇒ mode add), `AC-2 mọi phiếu đã hủy`, `AC-2 (T-237) có badge + filled vẫn mode add`. Local (xem giới hạn 1): `anh/cay-chua-co-nhvk-sau.png` — node NHVK không badge, DOM `wf-tree-item wf-tree-item--level-1` (không `is-doc-filled`). Bấm node: `anh/bam-nhvk-chua-co-sau.png` → màn "Nhập hàng vào kho", URL `create?docCode=NHVK&treeNode=chi-cuc-1-sp_NHVK&goods=VT&method=NHAP_DCNB&treeRoot=37570`. Bấm node có dữ liệu (sau sửa): `anh/bam-nhvk-sau-VT.png`, cùng URL NHVK. |
| AC-3 (tsc, Karma, biome) | Xem mục 4. |

Đỏ–xanh (spec bắt được lỗi): tạm bỏ `filled` rồi chạy riêng spec mới ⇒ `TOTAL: 4 FAILED, 2 SUCCESS` (4 test AC-1/filled fail; 2 test "không filled" vẫn đạt); khôi phục đúng nội dung sửa (diff còn +2 dòng) rồi chạy lại ⇒ đạt.

## 4. AC-3
| Kiểm | Lệnh | Kết quả |
|---|---|---|
| tsc app | `npx tsc -p projects/dtnn/tsconfig.app.json --noEmit` | exit 0, không lỗi |
| tsc spec | `npx tsc -p projects/dtnn/tsconfig.spec.json --noEmit` | exit 0, không lỗi |
| Karma spec mới | `ng test dtnn --watch=false --browsers=ChromeHeadless --include '.../import-tree.store.nhvk-node-dam.spec.ts'` | 6 test, đạt (đã thấy 4 FAILED khi bỏ sửa, mục 3) |
| Karma toàn bộ process-tree | `ng test dtnn --watch=false --browsers=ChromeHeadless --include 'projects/dtnn/src/app/components/process-tree/**/*.spec.ts'` | **TOTAL: 222 SUCCESS, FAILED: 0** (log `karma-process-tree.log`) |
| biome lint | `pnpm exec biome lint --reporter=summary <tệp đổi>` | 0 lỗi; 1 cảnh báo `useSimplifiedLogicExpression` ở dòng `if (!live.length && !vouchers)` của `serialReceiptBadge` — mã có sẵn, không nằm trong diff, mức warning (`pnpm lint` chạy `--log-level=error` nên không chặn) |

## 5. Giới hạn
1. DEV (tài khoản luong_chicuc3) không có nhánh nào hiện node NHVK mà chưa có dữ liệu: quét Vật tư (ĐCNB là hình thức duy nhất có bước NHVK) cả 3 QĐ đều Hoàn thành; các cây Lương thực (4 QĐ đã quét) và Muối (2 QĐ đã xem) không có node NHVK — chỉ trong phạm vi đã quét, không kiểm hết mọi QĐ. Để chụp "giữ kiểu cũ" tôi giả lập CHỈ ở trình duyệt: `page.route` sửa phản hồi `GET .../business-minutes/37675/decision-tree`, bỏ 4 chứng từ NHVK/PNK của nhánh trước khi FE nhận (`mock.cjs`). DEV không bị ghi gì. Do đó ảnh này là giả lập phản hồi; phần "kiểu cũ" còn có spec bảo chứng.
2. Trên ảnh `bam-nhvk-chua-co-sau.png` ô "Danh sách phiếu nhập kho" vẫn hiện 2 PNK vì API vouchers riêng không bị sửa trong giả lập; toast "Lỗi … field-options/batch: 0 Unknown Error" là do script chặn mọi POST ghi/không nằm trong danh mục truy vấn (chỉ đọc), không phải lỗi DEV/FE.
3. Chỉ chạy FE local (`ng serve dtnn --port 4400`, proxy mặc định về DEV, đã tắt sau khi chụp); chưa đối chiếu trên DEV đã deploy.
4. Biome không áp dụng cho tệp `*.spec.ts` (cấu hình bỏ qua); tsc spec đã đạt.
5. Chỉ phần "đậm/nhạt" của T-251; 2 lỗi tester khác trong ràng buộc cha (PNK không gọi lại lấy id) thuộc T-248/T-246, không làm ở đây.

## 6. Tệp trong `plans/nhvk-node-dam/`
`BAO-CAO.md`, `anh/*.png`, `shot.cjs` (trước/sau, bấm node), `scan.cjs` (quét cây), `mock.cjs` (giả lập nhánh chưa có NHVK), `lib.cjs` (đăng nhập, chặn ghi; mật khẩu chỉ đọc trong bộ nhớ từ `bi-mat.env`, không ghi ra tệp/ảnh), `karma-*.log`, `fe-serve-4400.log`.
