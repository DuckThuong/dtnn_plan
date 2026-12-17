T-253 — tiến độ dựng luồng Vật tư mới CC-KV3 (14/12/2026, SL-DEV-GROUP-2). CHƯA GHI gì lên DEV.

## Đã xác minh (SELECT DEV + đọc mã/docs)
- Gốc cấp Cục lập ở "Căn cứ quản lý hàng" `/document-management` (MENU_ITEM QL_VAN_BAN, PERMISSION null); danh sách NHAP_HANG_QT ẩn Thêm mới với mọi danh sách nhập (`fe-angular document-list.const.ts:166-175` canCreateInList) ⇒ khớp s1-probe.
- Tiền lệ admin_dtnn lập gốc VT Cục: 37253 341/QĐ-DTNN (NHAP_VT_KHAC), 37222 146/CV-DTNN (NHAP_VT_DTHAU) — QDNH, duyệt qua QLVB (qlvb-callback, EXT_SYSTEM) ~2 phút sau gửi. Cả 3 gốc không phân bổ cho 90055.
- Chuỗi nhánh 15/QĐ-CC-KV3 (BRANCH_KEY 37570:90055): QĐ giao NV 37675 → LNK 37700 (EXTERNAL) → TBNH x3 (Dự thảo) → PNK/0008 37726 (EXTERNAL) → NHVK 37784 (Dự thảo, SERIAL_LOT) → PNK/0014 37785 → NHVK 37786.
- Hàng 28 "Máy phát điện 30kVA" GOODS.MANAGE_SERIAL=0 nhưng NHVK 37784 vẫn có lưới SERIAL_LOT (serial 1001/1002) ⇒ dùng lại hàng 28 như nhánh 15.
- PNK NHAP_KHAC 36619 (PNK/2416/2026/CC-HN) không có CONTRACT_NO ⇒ [Inference] hợp đồng không chặn PNK Nhập khác; kiểm lại trên UI.

## Kế hoạch (chưa chạy)
1. admin_dtnn: /document-management → Thêm mới QDNH, Nhập khác, VT, hàng 28 SL 10, phân bổ CC-KV3, trích yếu "E2E-261214 PM-2064 ..." → gửi duyệt (QLVB/EXTERNAL).
2. luong_chicuc3: QĐ giao NV (căn cứ gốc mới) → duyệt → Bắt đầu thực hiện.
3. LNK (nếu cần) → đúng 1 PNK Dự thảo → NHVK nhập serial E2E-261214-SN-2064-1/2.

## Chặn 14/12 ~12:05
- Script đọc `scripts/kv3-s2-probe-qlvb.js` không tới được form đăng nhập (2 lần).
- `GET /manager-service/cdtnn-manager/auth/sso/login?redirectUri=...` ⇒ HTTP 400 `{"detail":"Không truy cập được kho phiên đăng nhập. Vui lòng thử lại sau."}`; FE hiện "Đăng nhập thất bại". Web tĩnh 200.
- ⇒ DEV không đăng nhập được, dừng chờ.

## Thử lại theo chỉ đạo LEAD (chỉ GET sso/login, redirectUri=<WEB>/auth/sso/callback)
- 11:44 → 400 kho phiên; 11:54 → 400 kho phiên; 12:04 → 200 ⇒ chạy tiếp.
- Bước QĐ cấp Cục dùng DEV_ACC_GIAMSAT_LUONG_* (đúng người lập 390/391) thay admin_dtnn.

## Đã ghi lên DEV qua UI (chi tiết: plans/verify-261214/tao-moi.tsv, log: kv3-1pnk/s5..s10-*)
1. giamsat_luong: 38008 396/QĐ-CDTNN (QDNH VT NHAP_KHAC, OTHER_IMPORT 90055 hàng 28 SL 10, E2E-261214) → gửi QLVB → DaDuyet 1287/QĐ-QLVB (12:11).
2. luong_chicuc3: 38009 23/QĐ-CC-KV3 (QĐ giao NV, WH_ASSIGN kho 90056 hàng 28 SL 10, căn cứ 396) → QLVB → DaDuyet 1288/QĐ-QLVB (12:21).
3. luong_chicuc3: cây 396 → Bắt đầu thực hiện nhánh 38008:90055 (POST start-execution) ⇒ Đang thực hiện.

## CHẶN 12:3x — LNK và PNK bắt buộc "Số hợp đồng", danh sách rỗng
- DOC_FIELD_RULE: CONTRACT_NO REQUIRED (APPLY_WHEN null) ở cả LNK và PNK; nguồn SQL DOC_TYPE_FIELD.SOURCE_REF chỉ lấy SYNC_CONTRACT (STATUS=1, MUA_BAN với NHAP_KHAC) khớp DECISION_NO/CONTRACT_NO trong chuỗi QĐ + SYNC_CONTRACT_SITE kho thuộc chi cục.
- SYNC_CONTRACT là bảng đồng bộ ngoài; các dòng test hiện có do tester chèn SQL (CREATED_BY t199/TEST2). Không có màn nào tạo hợp đồng ⇒ không đi tiếp "chỉ qua giao diện" được; MCP DB của tôi chỉ đọc.
- Chưa tạo LNK/PNK/NHVK. Dữ liệu 38008/38009 + start-execution đang nằm trên DEV, chờ quyết định (đi tiếp bằng SQL hợp đồng hay dọn).

## LEAD chọn hướng (1) — CHỈ SOẠN SQL, LEAD trình anh chạy
- `sql/hd-e2e-261214.sql`: 1 SYNC_CONTRACT 'E2E-261214-396/HĐMB' (MUA_BAN, DECISION_NO 396/QĐ-CDTNN, NCC 2 như HĐ 4997) + 1 SYNC_CONTRACT_GOODS (hàng 28, nhóm 33, UOM 2, SL 10) + 1 SYNC_CONTRACT_SITE (kho 90056 DK-KV3-VT, SL 10); id = SEQ_SYNC_CONTRACT/_GOODS/_SITE (.NEXTVAL/.CURRVAL cùng phiên); CREATED_BY 'e2e-261214'.
- `sql/hd-e2e-261214-ROLLBACK.sql`: xoá site → goods → contract theo CONTRACT_NO + CREATED_BY.
- SELECT trước (12:4x): chưa có HĐ nào số đó / DECISION_NO 396 hoặc 23; độ dài cột đủ.
- Kiểm lại (lượt sau): SELECT SYNC_CONTRACT theo CONTRACT_NO 'E2E-261214%'/CREATED_BY 'e2e-261214' ⇒ 0 dòng (chưa chạy). LEAD 12:44: chờ quyết định của @thuongtd6, giữ nguyên hiện trạng, LEAD tự nhắn (1) đã chạy → làm tiếp / (2) dừng → dọn 38008/38009 rồi nộp dạng bị chặn.
- Kiểm lại lần 2: SYNC_CONTRACT E2E-261214 vẫn 0 dòng. LEAD trả lời: chọn (3) tiếp tục chờ @thuongtd6, giữ nguyên hiện trạng, không ghi thêm DEV, không hỏi lại; LEAD sẽ chủ động nhắn.
- [Inference] khớp nguồn ô Số hợp đồng: chuỗi 23/QĐ-CC-KV3 → cha 396 (c.DECISION_NO=t.DNO), MT=NHAP_KHAC ⇒ MUA_BAN, site 90056 có PARENT_ID=90055=CC nhánh. Chỉ xác nhận được sau khi chạy (mở lại form LNK).
