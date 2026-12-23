# E2E local các việc code ngày 18/12 — QLNH (chạy 23/12/2026)

Môi trường: FE local http://localhost:4400 (nhánh `thuongtd6/feat/update-qlnh`, có `380c7e50`), BE local config-engine :8104 / inventory :8103 / bpm :8086 (khởi động 23/12 09:22–09:23, HEAD có đủ 6 commit BE), DB DEV.
Harness `%LOCALAPPDATA%\Temp\dtnn-jira\e2e1223.cjs`, chặn ghi (không đặt ALLOW_WRITE). Kịch bản: `e1218-*.cjs` cùng thư mục.
Mọi lần chạy: **BLOCKED = []**, INV_LOCAL hits = 0 (các ca không gọi inventory).

Dữ liệu chọn theo VIS-1812 (đã lên DEV 09:29): chỉ dùng bản Dự thảo do chính tài khoản đăng nhập lập.

| # | Việc | Kết quả |
|---|------|---------|
| 1 | D63-1 | **ĐẠT** |
| 2 | PM-2586 | **KHÔNG CHẠY ĐƯỢC** (không có ca dương tính; có nghi vấn, xem dưới) |
| 3 | PM-2579 | **ĐẠT** phần code/script; có lệch so với md do cấu hình sửa sau (xem dưới) |
| 4 | V95-R01 | **ĐẠT** (cả BE lẫn ô ISSUER_LEVEL, script đã chạy DEV 09:29) |
| 5 | D54-b | **ĐẠT** |
| 6 | PM-2599 | **ĐẠT** |
| 7 | PM-2550 | **ĐẠT** |

---

## 1. D63-1 — LTM ĐCNB mở nhánh bằng QĐ giao NV — ĐẠT
- DB: `SELECT TYPE,CODE,VALUE,UPDATED_BY FROM AP_DOMAIN WHERE TYPE LIKE 'IMPORT_BRANCH_%KIND' AND CODE IN ('NHAP_LTM_DCNB','NHAP_VT_DCNB')`
  → NHAP_LTM_DCNB: OPENING = "Quyết định giao nhiệm vụ nhập hàng cho các điểm kho", SUPPLEMENT = "QĐ điều chuyển nội bộ Chi cục" (UPDATED_BY `d63-1-dcnb-ltm-261218`, 18/12 19:08), khớp NHAP_VT_DCNB.
- admin_dtnn, API `GET /business-minutes/37331/decision-tree` (385/QĐ-DTNN, nhánh `37331:90055` KV3):
  - decision 37338 `02/QĐ-CC-KV3` (QĐ giao NV) `branchOpening=true`
  - supplementaryDecisions 37342 `03/QĐ-CC-KV3` (QĐ ĐCNB Chi cục) `branchOpening=false leading=true`
- Cây 37553 (389/QĐ-CDTNN, nhánh chỉ có QĐ ĐCNB 37559 `11/QĐ-CC-KV3`): `decisions=[]`, 37559 là văn bản phụ; node Chi cục không mang số QĐ (chờ lập QĐ giao NV) — đúng ghi chú ảnh hưởng của script.
- UI: node 3 = "Chi cục DTNN khu vực III (02/QĐ-CC-KV3)", con 3.1 = "QĐ điều chuyển nội bộ Chi cục (03/QĐ-CC-KV3)".
- Ảnh: `d63-1-37331-dau-cay.png`, `d63-1-37553-dau-cay.png`, `d63-1-admin-37331.png`. CE_LOCAL hits 6 + 10 (có `/37331/decision-tree`, `/37553/decision-tree`).

## 2. PM-2586 — người lập không có quyền Xem kho vẫn thấy chứng từ mình lập — KHÔNG CHẠY ĐƯỢC
- Tìm ca: luật `BRANCH_VIEW_OWN_UNIT_ONLY` bật (IMPORT). Quyền Xem kho (WAREHOUSE_PERMISSION, CAN_VIEW=1): thuong_test chỉ có Điểm kho Vũ Thư 90056 (thuộc KV3 90055); luong_chicuc3 90055; luong_chicuc2/luong_totruong 90070; admin_dtnn có nút Cục 5 (thấy mọi nhánh).
  `SELECT CREATED_BY, BRANCH_KEY, COUNT(*) FROM DOC_HEADER WHERE STATUS=1 AND DIRECTION='IMPORT' AND ((CREATED_BY IN ('thuong_test','luong_chicuc3','thukho_kv3') AND BRANCH_KEY NOT LIKE '%:90055') OR (CREATED_BY IN ('luong_chicuc2','luong_totruong') AND BRANCH_KEY NOT LIKE '%:90070')) GROUP BY …`
  → chỉ thuong_test có chứng từ ở nhánh KV1 (`…:6`), vd nhánh `29114:6` (198/QĐ-CUC-TEST, NHAP_LTM_KHAC): LNK 29119, TBNH 29120, BKCH 29121, PNK 29123 do thuong_test lập; BBDC 29124, BKPN 29125, BCKQ 29126 do thukho_luong lập.
- Chạy bằng thuong_test: `decision-tree` 29114 → 400 "Không tìm thấy chứng từ… không có quyền xem"; 29116 (QĐ của mình) và 29123 (PNK của mình) → 400 "Bạn không có quyền đối với chứng từ hoặc dòng dữ liệu này" (`docConfiguredAccess.denied`). `GET /business-minutes/{id}` cũng 400 như vậy. Cây không mở được nên không tới đoạn code PM-2586. Không có cây nào có cả nhánh người xem thấy được lẫn nhánh có chứng từ của người đó ngoài quyền kho (SELECT gộp theo gốc BRANCH_KEY ra 0 dòng).
- **Nghi vấn (chưa sửa):** `DocHeaderServiceImpl.java:2304-2308` (`loadForTree`: `visibility.requireVisible` + `access.requireRecord` ACCESS_SCOPE) chặn người lập ngay cả với chứng từ của chính họ. Nên khi người lập không có quyền Xem kho của Chi cục nhánh, đoạn giữ nhánh ở `DocDecisionTreeService.java:497` (`keepOwnDocsOnly`) chỉ chạy được nếu mở cây từ một văn bản khác mà người đó đọc được. Cần anh chốt: "người lập luôn thấy chứng từ của mình" có áp cho cả ACCESS_SCOPE/visibility khi mở chi tiết không.
- CE_LOCAL hits 6 (có `/29114/decision-tree`); BLOCKED [].

## 3. PM-2579 — Đơn vị ban hành văn bản căn cứ (chiều nhập) — ĐẠT, có lệch md
- DB `DOC_TYPE_FIELD` QDNH mục `S01_BASIS`: DECISION_NO(1) · PARENT_DECISION_LEVEL(2) · DECISION_SIGN_DATE(3) · **PARENT_ISSUING_ORG_NAME(4)** "Đơn vị ban hành văn bản căn cứ" (CREATED_BY `pm2579-dvbh-can-cu-261218`) · REPLACED_DOC_NO(5).
- luong_chicuc3, API field-options PARENT_ISSUING_ORG_NAME theo Số văn bản căn cứ:
  - `TEST-NHKH-LT-01/QĐ-CP` → Cấp Nhà Nước → ["Chính phủ","Chính phủ"]
  - `TEST-NHKH-LT-01/QĐ-BTC` → Cấp Bộ → 9 Bộ (mặc định Bộ Tài chính)
  - `SYNC-011226-NH-LT-KV3/QĐ-CDTNN` → Cấp Cục → 15 kho DEPT (mặc định Cục Dự trữ Nhà nước)
  - `02/QĐ-CC-KV3` → Cấp Chi Cục → 38 kho BRANCH (mặc định Chi cục DTNN khu vực III)
- UI Sửa 38456 (39/QĐ-CC-KV3, Dự thảo của luong_chicuc3; không Lưu): thứ tự nhãn đúng md; ô **không có dấu \*** (không bắt buộc); hiện "Cục Dự trữ Nhà nước". Ảnh `pm2579-38456-edit.png`. CE_LOCAL hits 7.
- **Lệch md `quan-ly-van-ban.md:69` (do cấu hình sửa sau, không phải commit 2df5ce014):** dòng ô trên DEV đã bị `tuyenhd-qdnh-org-lock-always-2112` (21/12 17:36) đổi thành `READONLY_WHEN=ALWAYS`, `DEFAULT_EXPR=SOURCE_FIRST()`, `DEPENDS_ON=DECISION_NO`, nguồn chọn sẵn đơn vị của văn bản căn cứ ⇒ trên UI ô bị khoá (disabled), người dùng không tự chọn được; md vẫn ghi "Chọn từ danh mục". Cần anh xác nhận việc khoá là chốt mới hay phải mở lại. "Cấp văn bản căn cứ" là ô LABEL tự điền theo Số văn bản căn cứ ⇒ "đổi Cấp" = đổi Số văn bản căn cứ; danh sách nạp lại theo cấp như trên.
- Ghi nhận phụ: danh sách có giá trị trùng ("Chính phủ" ×2, "Bộ Tài chính" ×2) — dòng mặc định lấy từ ISSUE_ORG_NAME của QĐ đồng bộ không gộp được với tên trong AP_DOMAIN ISSUINGBODY (nghi do khác dạng Unicode tổ hợp/dựng sẵn; chưa kiểm). Danh sách Cấp Cục có tên kho rác test ("T197 Kho 59800"…) do dữ liệu WAREHOUSE mức DEPT trên DEV.
- Ảnh `d63-1-37331-dau-cay.png` cho thấy thêm: QĐ cũ 385/QĐ-DTNN (Cấp Bộ) không có giá trị ô này (lập trước khi có ô).

## 4. V95-R01 — cấp tài khoản theo nút cao nhất gắn cờ Xem — ĐẠT
- Script đã chạy DEV: `DOC_TYPE_FIELD` ISSUER_LEVEL của QDNH, TTNH, QDXH có UPDATED_BY `v95-cap-tk-theo-xem-261218` (23/12 09:29).
- Cấp kỳ vọng (SQL `USER_GRANT_LEVEL` của commit chạy trên DEV): admin_dtnn 3; **luong_totruong 4** (SYNC_USER.ORG_UNIT_ID = Cục nhưng quyền kho chỉ ở KV2 + điểm kho ⇒ trước đây ra 3); luong_chicuc3 4.
- ISSUER_LEVEL (field-options, option đầu = cấp tài khoản):
  - luong_totruong: QDNH/TTNH ["4 Cấp Chi Cục","3 Cấp Cục"], QDXH ["4"]
  - admin_dtnn: QDNH/TTNH ["3","4"], QDXH ["3"]
  - luong_chicuc3: QDNH/TTNH ["4","3"], QDXH ["4"]
- `POST /document-management/search-all`, canWrite theo cấp:
  - luong_totruong (106 dòng): Nhập QDNH Cấp Chi Cục canWrite=true 4, Cấp Cục false 7; TTNH Chi Cục true 72 / Cục false 17; Xuất QDXH Chi Cục true 4.
  - luong_chicuc3 (130 dòng): QDNH Chi Cục true 22 / Cục false 12; QDXH Chi Cục true 4 / Cục false 1.
  - admin_dtnn (lọc nhập, 3.880 dòng): QDNH Cấp Cục true 1.733 (98 false: nguồn kế hoạch), Chi Cục false 1.673; TTNH Cục true 18 / Chi Cục false 82.
- Ảnh `v95-luong_totruong-qlvb.png`, `v95-admin_dtnn-qlvb.png`, `v95-luong_chicuc3-qlvb.png`. CE_LOCAL hits 5 mỗi tài khoản (có `/document-management/search`, `/don-vi`).
- Ghi nhận phụ: `search-all` của admin_dtnn không lọc chạy quá 30 giây (lần đầu timeout ở harness); lọc `nhapXuat=nhap` thì trả 3.880 dòng.

## 5. D54-b — văn bản gửi QLVB bị Từ chối luôn Xem ra tệp đã gửi — ĐẠT
- DB: `SELECT … ROUND((UPDATED_AT-REJECTED_AT)*86400) FROM DOC_HEADER WHERE SIGN_SUBMIT_MODE='EXT_SYSTEM' AND APPROVAL_STATUS='TuChoi'`
  - 14216 `QDXH-BD-C7-21/2026/CC-HN` (admin_dtnn): từ chối 10/11 21:12:19, UPDATED_AT 26/11 13:48:35 (lệch 1.355.776 giây). Tệp đã gửi: CURRENT_DOCUMENT FILE_ID 18399 = GENERATED_DOCUMENT 5564, `import/generated-docs/2026/11/10/cc-hn_20261110211215649.pdf` (62.518 byte).
  - 12720 `199/QĐ-CDTNNKV-I`: lệch 1.277.638 giây; tệp `…/q_-cdtnnkv-i_20261110205838183.pdf` (61.874 byte).
- admin_dtnn `GET /business-minutes/{id}/render?view=true&hideUnissuedDocNo=true` (BE local) so với tải tệp đã gửi:
  - 14216: 62.518 byte, sha256 `494220127341f2e9…`, **trùng byte = true**, tên tệp `cc-hn_20261110211215649.pdf`.
  - 12720: 61.874 byte, sha256 `0ff949a93d032cd9…`, **trùng byte = true**.
- UI `/document-management/14216/view` → Xem văn bản: request `14216/render?attachment=false&view=true&hideUnissuedDocNo=true` 200, 62.518 byte (= tệp đã gửi).
- Bằng chứng: `d54b-14216-xem.pdf`, `d54b-14216-da-gui.pdf`, `d54b-14216-xem-p1.png`, `d54b-14216-ui.png`, cặp `d54b-12720-*`. CE_LOCAL hits 11.

## 6. PM-2599 — bản in PNK chỉ in họ tên người giao hàng — ĐẠT
- DB: `DOC_TYPE.TEMPLATE_PATH` PNK = `category/doc-templates/mauin-pnk-261218/pnk-261218.docx`.
- Chứng từ: 37326 `PNK/2488/2026/CC-HN`, Dự thảo của admin_dtnn (vẫn dựng từ mẫu), DELIVERER_NAME "Tran Van Hoa", DELIVERER_ORG "Cong ty CP Luong thuc Nam Ha", DELIVERER_ADDRESS "Lo B2, KCN Dinh Vu, Hai An, Hai Phong".
- `render?view=true` 200 (89.278 byte) → PNG: dòng "- Họ, tên người giao hàng: **Tran Van Hoa**" không còn " - Cong ty CP…"; "Địa chỉ: Lo B2, KCN Dinh Vu, Hai An, Hai Phong" cùng dòng, cột bên phải (địa chỉ dài xuống dòng trong cột phải). Chữ ký Người giao hàng: "Tran Van Hoa".
- Ảnh `pm2599-pnk-37326-p1.png`, `pm2599-pnk-37326-ui.png`; PDF `pm2599-pnk-37326.pdf`. CE_LOCAL hits 7.

## 7. PM-2550 — bỏ khoảng trống thừa trên "Đơn vị thực hiện" — ĐẠT
- Form 38456 (Căn cứ quản lý hàng, Dự thảo, chưa có chuỗi ký / lịch sử người bị huỷ): trong DOM có `dtnn-sign-chain-panel` = 0, `dtnn-cancel-user-history` = 0 (thẻ rỗng không còn được dựng).
- Đo: đáy hàng "Phân loại" y=343, đỉnh tiêu đề "Đơn vị thực hiện" y=405 ⇒ cách 62px (gồm viền/đệm khung + lề tiêu đề), không còn 2 khe 24px của thẻ rỗng.
- Ảnh `pm2579-38456-edit.png` (phần trên). Cùng lần chạy với ca 3.
