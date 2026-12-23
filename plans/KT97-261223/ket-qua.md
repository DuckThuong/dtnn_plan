# #26 KT-97 — Kết thúc chỉ chặn Chờ duyệt · Dự thảo sau Kết thúc chỉ Xem/Xóa · khoá serial (23/12/2026)

Docs: vòng 97 R01, 107 R01, 111 R01 (Kết thúc chỉ chặn Chờ duyệt); vòng 98 R01 (Dự thảo sau Kết thúc chỉ Xem · Xóa, trừ BCKQ); vòng 108 R02 (serial PNK Dự thảo sau Kết thúc chỉ xem). `0-thiet-ke-tong-quan.md:416, 458`; `quy-uoc-ql-nk.md:122, 132, 204`; `qd-nhap-hang.md:203-205`; `nhap-hang-vao-kho.md:22, 116, 127`; `chi-cuc-bb-kk.md:83`.

## Sửa (commit BE `df59e6785`, FE `69d24f82`)

| Phần | Nơi sửa |
|---|---|
| ① Dự thảo / serial Đang nhập không chặn Kết thúc | DB: script `update-nhap-hang-261223-kt97-ket-thuc-chi-chan-cho-duyet.sql` (+ ROLLBACK) tắt `AP_DOMAIN IMPORT_BRANCH_RULE` `FINISH_BLOCK_DRAFT`, `FINISH_BLOCK_SERIAL_IN_PROGRESS` (STATUS=0). Dry-run mã **`fc4db7442b3c`** — **chưa chạy DEV** |
| ① BB kiểm kê Dự thảo không chặn Kết thúc | BE `DocExecutionStatusService.requireStocktakeResolved`: chỉ đếm BB Chờ duyệt |
| ② Dự thảo chiều nhập sau Kết thúc chỉ Xem · Xóa (trừ BCKQ) | BE `DocBranchActionGuard.isDraftOfFinishDeleteType`: ngoài loại `finish-delete-draft-doc-types` (TBNH), mọi Dự thảo chiều nhập trừ `finish-exempt-doc-types` (BCKQ). FE dùng lại cờ `finishedDeleteAllowed` / `readOnlyRecord` (không sửa) |
| ③ Serial PNK Dự thảo sau Kết thúc chỉ xem | BE `DocImportSerialRules` (`branchFinished`, chặn lưu ⇒ key `stock.serial.branchFinished` VI/EN; `lockedByVoucher`, `lockedVouchers`), `DocImportSerialVoucherService.row` (`serialEditable=false`). FE câu nhắc tách ra `utils/serial-voucher-hint.util.ts` |

## Kiểm thử

- BE: `DocBranchActionGuardTest` 9/9 (thêm ca vòng 98), `DocImportSerialRulesTest` 19/19 (thêm ca vòng 108 R02), `DocExecutionStatusImportStartTest` 32/32 (đổi ca BB kiểm kê: Chờ duyệt chặn, Dự thảo / Đã hủy không), `DocExecutionStatusFinishRulesTest` 16/16; **`:config-engine-service:test` 3765 tests, 0 failures**.
- FE: Karma 9/9 (`serial-voucher-hint.util.spec.ts` mới + `single-pnk-auto-open`), `tsc -p tsconfig.app.json` 0 lỗi, biome không thêm lỗi mới (lỗi còn lại có từ trước).

## E2E local A/B (chỉ đọc, BLOCKED [], admin_dtnn; A = BE local 10:50, B = BE DEV cũ)

| Ca | Dữ liệu | B (BE cũ) | A (BE mới) |
|---|---|---|---|
| ② PNK Dự thảo nhánh đã Kết thúc | PNK 13047 `PNK/1692/2026/CC-HN` (QĐ P7-261102-lt-ttiep-GNV, Hoàn thành) | render `readOnlyRecord=false`, `finishedDeleteAllowed=false`; UI nút **Xóa, Chỉnh sửa** | `readOnlyRecord=true`, `finishedDeleteAllowed=true`; UI chỉ **Xóa** (+ Xem văn bản) — **ĐẠT** |
| ② như trên | PNK 6210 `PNK/0600/2026/CC-HN` (Vật tư ĐCNB, QĐ Y3-261031-vt-dcnb-GNV, Hoàn thành) | như trên | như trên — **ĐẠT** |
| ③ Serial PNK Dự thảo nhánh đã Kết thúc | `import-serial/vouchers?decisionNo=Y3-261031-vt-dcnb-GNV/QĐ-CCHN` | PNK/0600 Dự thảo `serialEditable=true` | PNK/0600 `serialEditable=false`; PNK/0479 Đã duyệt vẫn `false` — **ĐẠT** |

Ảnh: `ui-pnk-13047-A.png` / `-B.png`, `ui-pnk-6210-A.png` / `-B.png`. Log: `log-A-*`, `log-B-*`, `log-ui-*`. Kịch bản: `kt97-ro.cjs`, `kt97-ui.cjs`.

## Chưa E2E

- **① Kết thúc khi còn Dự thảo / serial Đang nhập:** cần tắt 2 cờ trên DEV (script `fc4db7442b3c`). Chạy trước khi deploy BE ⇒ web DEV cho Kết thúc khi còn Dự thảo nhưng Dự thảo đó vẫn Sửa / Gửi duyệt được (BE cũ chỉ khoá TBNH). Nên chạy **sau** khi deploy BE có #26, rồi E2E Kết thúc 1 nhánh có Dự thảo + nhánh kiểm kê có BB Dự thảo.
- Câu nhắc serial trên giao diện (màn Nhập hàng vào kho) — chỉ kiểm qua spec + API.

## Bổ sung 23/12 11:58 — E2E ① Kết thúc thật (cửa sổ tắt cờ tạm trên DEV, anh duyệt)

- 11:58:03 chạy script tắt cờ `fc4db7442b3c` (2 dòng `IMPORT_BRANCH_RULE` STATUS=0) → chạy `buoc2/chay-buoc2.sh` trên BE local (FE :4400, config-engine :8104) → **11:58:45 chạy ROLLBACK `232e7bbf595b`** (bật lại 2 cờ). Cửa sổ ≈ 42 giây. Kịch bản, log: `buoc2/` (`chuan-bi.md`, `log-*.txt`).
- Mốc "trước" (cờ bật, bước 1): cả 4 nhánh Kết thúc ⇒ 400 `draftDocs`.

| Ca | Nhánh | Kết quả |
|---|---|---|
| ① + ② + Mở lại | QĐ 35575 `01/QĐ-CC-KV3` (LNK 35579, 36093, PNK 38385 Dự thảo; luong_chicuc3) | **ĐẠT 15/15**: Kết thúc 200 (Hoàn thành); 3 Dự thảo `readOnlyRecord=true`, `finishedDeleteAllowed=true`; PUT Sửa và Gửi duyệt LNK 35579, PNK 38385 ⇒ 400 "đã kết thúc thực hiện — toàn nhánh chỉ xem"; Mở lại 200 ⇒ Đang thực hiện, Dự thảo sửa được lại |
| ③ serial | QĐ 18484 (Vật tư, PNK 18542 Dự thảo; admin_dtnn) | **ĐẠT 5/5**: Kết thúc 200; `serialEditable` true → false sau Kết thúc → true sau Mở lại |
| BB kiểm kê Dự thảo | QĐ 9111 `T8-QDKK-MU-A` (4 BBKK Dự thảo) | **ĐẠT**: không còn chặn, Kết thúc 200; Mở lại 200 |
| Đối chứng Chờ duyệt | QĐ 30594 `1294/QĐ-CC-HN` (LNK Chờ duyệt + 2 PNK Dự thảo) | **ĐẠT 3/3**: vẫn 400 `pendingDocs`; popup chỉ liệt kê bản Chờ duyệt (Dự thảo không còn) |

- Sau ROLLBACK (SELECT): 2 cờ STATUS=1; QĐ 35575, 18484, 9111 không còn `EXEC_FINISHED_AT` / lý do thiếu chỉ tiêu, `COMPLETED_AT` null — dữ liệu trở lại như trước.
- **Chưa thử được:** "serial Đang nhập không chặn Kết thúc" — mọi nhánh có NHVK Đang nhập trên DEV đều còn Chờ duyệt (đã thử 2421, 8698, 12487, 31867, 30594). Luật này chỉ là cờ `FINISH_BLOCK_SERIAL_IN_PROGRESS` (code có sẵn, có unit test).
- **Còn lại khi deploy:** chạy lại script `fc4db7442b3c` **sau** khi deploy BE (không ROLLBACK).
