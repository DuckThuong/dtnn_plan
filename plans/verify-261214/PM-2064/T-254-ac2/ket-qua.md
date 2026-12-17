# T-254 — PM-2064 AC-2: đối chứng nhánh 15/QĐ-CC-KV3 (2 PNK) — ĐẠT

- FE local :4400, HEAD fe-angular `16fa1783` (cây làm việc có thêm 1 thay đổi chưa commit ở `import-tree-doc-nodes.ts`: `filled: badge !== null` — chỉ ảnh hưởng in đậm tên node, không đụng logic tự mở phiếu) + BE DEV. Tài khoản luong_chicuc3 (đọc từ bi-mat.env, không in).
- Script: `scripts/t254-ac2.js` (MODE='that', không giả phản hồi, chặn mọi request ghi). Chạy lại 14/12 sau khi DEV hết lỗi "kho phiên đăng nhập" (GET sso/login → 200).

## Kết quả (log.json)
| Bước | URL | Chưa chọn phiếu | Nhắc chọn phiếu | Số PNK trên form |
|---|---|---|---|---|
| 4-node-NHVK | `/document-dynamic/menu/NHAP_HANG_QT/create?docCode=NHVK&treeNode=chi-cuc-1-sp_NHVK&...&treeRoot=37570` | có | có | không |
| 5-F5 | giữ nguyên URL trên | có | có | không |

- GET `/config-engine/api/business-minutes/import-serial/vouchers?decisionNo=15/QĐ-CC-KV3` (2 lần: vào node + sau F5) trả đúng 2 PNK: `PNK/0008/2026/CC-KV3`, `PNK/0014/2026/CC-KV3`.
- Màn (ảnh `4-node-NHVK.png`, `5-F5.png`): badge "Chưa chọn phiếu", lưới "Danh sách phiếu nhập kho" có 2 dòng 0008/0014, mục Quản lý serial ghi "Chọn một phiếu nhập kho ở danh sách trên để nhập serial" ⇒ KHÔNG tự mở phiếu khi nhánh có 2 PNK.
- `network-blocked.json` = [] (không có request ghi nào phát sinh). DB không đổi.

## AC-1 (nhánh 1 PNK)
Chưa test được: nhánh mới 396/QĐ-CDTNN → 23/QĐ-CC-KV3 (T-253) dừng ở bước LNK/PNK vì thiếu hợp đồng (SYNC_CONTRACT E2E-261214 = 0 dòng lúc kiểm 14/12). Xem `../kv3-1pnk/1-T253-tien-do.md`.
