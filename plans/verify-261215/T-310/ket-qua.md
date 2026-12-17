# T-310 — E2E sau khi LEAD chạy script trên DEV (15/12 15:37) — tổng hợp 16:13

Môi trường: DB DEV (MCP oracle chỉ đọc), FE :4400 (`ng serve`, proxy `../T-308/e2e/proxy.t308.json`), BE config-engine :8114 (lên 16:09, `be-8114-r3.log`; 2 lần trước lỗi khởi động: `be-8114.err.log`, `be-8114-r2.log` cổng 8104).
SSO thật (DTNN_ADMIN qua form). Không tạo chứng từ mới → không có `tao-moi.tsv`.

| AC | Cấu hình / mẫu in (đã tự kiểm lại DB) | Giao diện / bản in thật | Bằng chứng |
|---|---|---|---|
| AC-1 | ĐẠT: BUDGET_REL_CODE `VISIBLE_WHEN=FALSE` ở 5480 (BBXNKL 306), 34485 (BBDC 281), 27672 (BBGN 403), UPDATED_BY script v85; placeholder BBGN 9306 STATUS=0; BBGN-261210b.docx không còn QHNS. Dữ liệu cũ còn: BBXNKL 337, BBDC 389, BBGN 101 bản có giá trị | CHƯA chụp được | `ac1-ac2/ket-qua.md`, `ac1-ac2/db-dev-query.txt`, `ac1-ac2/docx-BBGN-261210b.txt` |
| AC-2 | ĐẠT: BKCH field 32684 (doc type 400) vẫn hiện; placeholder 12847 STATUS=1; BKCH.docx: `ĐƠN VỊ: ${ORG_UNIT}` rồi `Mã QHNS: ${BUDGET_REL_CODE}` ở phần đầu | CHƯA (mẫu đang gắn trên DEV `BKCH-lan9-261121.docx` chưa tải đối chiếu) | `ac1-ac2/docx-BKCH-assets.txt` |
| AC-3 | ĐẠT: BBDC PLAN_YEAR 34455 LABEL, READONLY_WHEN=ALWAYS, DEFAULT SOURCE_VALUE() theo năm VB Cục gốc cây; gốc 37875 `391/QĐ-CDTNN` → 2026 | CHƯA (route FE 404) | `ac3-ac5/ket-qua.md`, `ac3-ac5/01-db-dev-cau-hinh.txt` |
| AC-4 | ĐẠT (Khớp, có sẵn từ 14/12): DELIVERER_NAME 30864 ← SYNC_CONTRACT.REP_NAME theo CONTRACT_NO | CHƯA | `ac4/ket-qua.md` |
| AC-5 | ĐẠT: LNK (doc type 386) PLAN_YEAR 35402 LABEL/ALWAYS, cùng nguồn BBDC | CHƯA | `ac3-ac5/ket-qua.md` |

Hạn chế: mọi cặp gốc/con trên DEV đều năm 2026 = năm hiện tại → chưa tách được "năm gốc cây" với "năm hiện tại".
Vướng giao diện: `/document-dynamic/menu/NHAP_HANG_QT/37878?docCode=QDNH&mode=view` trên :4400 trả "404 - Page Not Found" (`ac3-ac5/local/00-goc-37878.png`) — chưa rõ nguyên nhân (route/menu/quyền).
