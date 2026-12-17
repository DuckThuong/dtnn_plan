# T-257 — PM-2064 AC-1: nhánh mới 1 PNK (38008:90055) — ĐẠT (14/12/2026)

Môi trường: FE local :4400 (fe-angular nhánh thuongtd6/feat/update-qlnh, có 16fa1783 + 183d40f5) + BE DEV, tài khoản luong_chicuc3 (đọc từ bi-mat.env, không in). Script: scripts/t257-ac1.js (chặn mọi request ghi), dựng dữ liệu: scripts/kv3-s10-cay-buoc.js (đã thêm bước css:/grid:).

## Dữ liệu dựng (qua giao diện DEV, luong_chicuc3)
- LNK 38013 LNK/0016/2026/CC-KV3 (Dự thảo): HĐ E2E-261214-396/HĐMB (SYNC_CONTRACT 4999 do LEAD chạy), hàng 28 SL 10.
- PNK 38016 PNK/0016/2026/CC-KV3 (Dự thảo): kho Ngăn 01 / VT.N_Lô 2, SL 10. Nhánh 38008:90055 chỉ có đúng 1 PNK.
- Log: kv3-1pnk/s10-lnk-w-write, s10-pnk-w-write (log.json có body + response).

## Kết quả test FE (log.json, ảnh 3-F5.png)
- GET import-serial/vouchers?decisionNo=23/QĐ-CC-KV3 → đúng 1 dòng PNK/0016/2026/CC-KV3 (4 lần: vào node, F5...).
- Bấm node "Nhập hàng vào kho" (URL docCode=NHVK, treeRoot=38008): KHÔNG hiện "Chưa chọn phiếu"/"Chọn một phiếu nhập kho"; form tự mở phiếu PNK/0016, ô "Số phiếu nhập kho" = PNK/0016/2026/CC-KV3, "Số lượng thực nhập" = 10; sau F5 vẫn vậy. Đối chứng nhánh 15 (2 PNK): T-254 vẫn nhắc chọn phiếu.
- Không có request ghi nào trong lượt test FE (network-blocked.json = []).
- Chưa làm: nhập/Lưu serial trên NHVK (không ghi thêm); "kèm serial đã nhập" của docs chưa kiểm vì chưa có serial.

## Dọn (CHƯA CHẠY — tôi chỉ có MCP DB chỉ đọc, cần LEAD/@thuongtd6 chạy)
1. sql/don-nhanh-38008-e2e-261214.sql — mã ccfa85175fc1: xoá mềm 38016, 38013, 38009, 38008 (kỳ vọng 4 dòng).
2. kv3-1pnk/sql/hd-e2e-261214-ROLLBACK.sql — mã acbef3ee3552: xoá HĐ test (chạy SAU bước 1).
ROLLBACK bước 1: sql/don-nhanh-38008-e2e-261214-ROLLBACK.sql — mã abad2fcbdc60.
SELECT kiểm sau dọn: DOC_HEADER_ID IN (38008,38009,38013,38016) AND STATUS=1 → 0 dòng; SYNC_CONTRACT CONTRACT_NO LIKE 'E2E-261214%' → 0 dòng. Hiện (trước dọn) 4 dòng STATUS=1 + 1 HĐ.
Nhánh 15 (37570:90055) và dữ liệu có sẵn: không đụng (script lọc theo id + DOC_NO).