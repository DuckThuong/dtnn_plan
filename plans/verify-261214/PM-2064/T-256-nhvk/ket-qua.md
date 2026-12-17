# T-256 — bổ sung NHVK/serial cho nhánh 38008:90055 + chụp tự mở kèm serial (14/12/2026)

## 1. Nhập serial qua UI DEV (http://10.15.24.72:8095, luong_chicuc3; tài khoản đọc từ bi-mat.env, không in)
- Script: scripts/t256-nhvk-serial.js. `probe` chặn mọi ghi → chỉ 1 request ghi: POST /config-engine/api/business-minutes/create, body VOUCHER_NO=PNK/0016/2026/CC-KV3, DECISION_NO=23/QĐ-CC-KV3, ACTUAL_QTY=10, SERIAL=[E2E-261214-SN-2064-1] (probe/log.json).
- `write` chỉ mở đúng POST business-minutes/create → 1 request ghi lúc 13:38:56 (write/log.json, network-allowed-writes.json); không request ghi nào khác.
- Kết quả DB (SELECT): DOC_HEADER 38018 NHVK/0001/2026/CC-KV3, DuThao, STATUS=1, luong_chicuc3; 11 DOC_ATTR 860429-860439; 3 DOC_GRID_ATTR 485075-485077; DOC_CROSS_REF 43834 (→38016 PNK/0016, VOUCHER), 43835 (→38009 23/QĐ-CC-KV3, DECISION); DOC_HEADER_WAREHOUSE 118878 (kho 90056); DOC_NO_COUNTER 76802 (NHVK, 90055, 2026) LAST_SEQ=1.
- Ghi chú: CREATED_AT DB của 38018 là 13:39:29, trễ 33 giây so với giờ request phía trình duyệt. [Inference] Do lệch đồng hồ giữa máy chạy test và DB/BE; 38018 là NHVK duy nhất trỏ tới PNK/0016.

## 2. Chụp tự mở kèm serial (FE local :4400, 16fa1783 + 183d40f5, + BE DEV; chặn mọi ghi)
- Script: scripts/t256-tu-mo.js → tu-mo/ (1-mo-cay-396, 2-node-NHVK, 3-F5, 4-vao-lai-node .png; log.json).
- GET import-serial/vouchers?decisionNo=23/QĐ-CC-KV3 → đúng 1 dòng PNK/0016/2026/CC-KV3 (6 lần).
- Bước 2, 3 (F5) và 4 (vào lại node): không có "Chưa chọn phiếu" hay "Chọn một phiếu nhập kho"; form tự mở PNK/0016/2026/CC-KV3, SL thực nhập 10, lưới serial có E2E-261214-SN-2064-1 (log coSerial=true; ảnh 3-F5.png). Node có nhãn "Đang nhập".
- network-blocked.json = [] (không có request ghi). FE local đã tắt sau khi chụp.

## 3. Script dọn (CHƯA CHẠY — chờ A12 xong, LEAD chạy)
- sql/don-nhanh-38008-e2e-261214.sql — mã mới **37a20b235316** (thay ccfa85175fc1): xoá mềm 38018 NHVK, 38016, 38013, 38009, 38008. Kỳ vọng 5 dòng.
- ROLLBACK: sql/don-nhanh-38008-e2e-261214-ROLLBACK.sql — mã mới **6dcda443a357** (thay abad2fcbdc60). Kỳ vọng 5 dòng.
- Chạy thử (SELECT cùng điều kiện WHERE, chỉ đọc): 5 dòng khớp (38008, 38009 DaDuyet; 38013, 38016, 38018 DuThao; đều STATUS=1).
- Sau bước trên mới chạy kv3-1pnk/sql/hd-e2e-261214-ROLLBACK.sql (mã acbef3ee3552).
- Không đụng: nhánh 15 (37570:90055), DOC_NO_COUNTER, và các chứng từ 38017/38019/38020 của nhóm khác.
