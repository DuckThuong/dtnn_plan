# T-312 — bổ sung bằng chứng sau khi LEAD trả bài (15/12/2026)

Không sửa thêm code. Commit giữ nguyên: BE `3c39dd429` [D35], `43c4f8682` [D36]; FE `1c6bc7d1` [D35], `fdf9a871` [D36]. D24 không có commit vì luật `minRowsMessages.STOCKTAKE_RESULT` đã có sẵn trên DEV (DOC_FIELD_RULE 14164, do script `update-nhap-hang-261214-bbkk-to-kiem-ke-thieu-dong.sql` tạo), không cần script mới.

## (1) D24 — E2E trên DEV, đăng nhập SSO thật → AC-1 ĐẠT

- Tài khoản `luong_qlh_cc3` (đăng nhập web Keycloak bằng Chrome headless, `web-call.js`; token là của web: azp=dtnn-client-id, có `sub`).
- Request giống request FE gửi khi bấm Lưu (lấy từ log T-285 `ui-C-cau-hinh-that-luu-in/log.json`), đổi `gridAttrs.STOCKTAKE_RESULT = []`, vị trí Lô 4 (92274) thuộc QĐ 04/QĐ-CC-KV3 — vị trí này chưa có BBKK nên không vướng luật trùng vị trí 9279. Tệp: `d24-steps.json`.
- Lần 1 (`d24-api-dev-lan1-sai-ngay.txt`): HTTP 400 `Ngày kiểm kê không được sau thời điểm hiện tại (15/12/2026 14:20)` — DOC_DATE 15:00 lớn hơn giờ máy chủ, do tôi đặt sai giờ, không phải lỗi hệ thống.
- Lần 2 (`d24-api-dev-bang-rong.txt`), DOC_DATE 14:00:
  ```
  POST /config-engine/api/business-minutes/create -> HTTP 400
  {"title":"Validation failed","status":400,"detail":"Chưa có hàng để kiểm kê","code":"BUSINESS_VALIDATION_FAILED","traceId":"e5ce4248-208f-4099-bfb7-4be4bdd5f81d"}
  ```
  Câu báo đúng nguyên văn theo luật 14164 (`{"minRowsMessages":{"STOCKTAKE_RESULT":"Chưa có hàng để kiểm kê", ...}}`).
- Không phát sinh dữ liệu: `SELECT ... DOC_HEADER WHERE CREATED_AT >= 15/12 14:15 AND DOC_NO LIKE 'BBKK%'` → 0 dòng. Đã ghi vào `plans/verify-261214/tao-moi.tsv` (dòng "T-312 D24 E2E-261215").

## (2) D36 — badge QĐ xử lý CLKK trên cây tiến trình DEV (chỉ đọc) → AC-3: KHỚP

Tìm trên DEV các QĐ xử lý chênh lệch kiểm kê (`QDNH`, `DECISION_KIND = 'QĐ xử lý chênh lệch kiểm kê'`) Đã duyệt: có 44 bản. Chụp cây của 3 nhánh tiêu biểu (`d36-cay.js`, tài khoản DTNN_ADMIN, trình duyệt chặn mọi request ghi — 0 request bị chặn). Trạng thái lấy từ chính phản hồi `GET /business-minutes/{QĐ}/decision-tree` (`supplementaryDecisions[].executionStatus`) và từ chữ trên node (`d36-cay.json`).

| Nhánh (ảnh) | QĐ xử lý | Cờ trên DB | Badge DEV | Kết luận |
|---|---|---|---|---|
| 38006 22/QĐ-CC-KV3 (`d36-cay-38006.png`) | 38020 398/QĐ-CDTNN | ⊕ ở **chính QĐ xử lý** `EXEC_STARTED_BRANCHES=90055` (14/12 14:38); Kết thúc nhập hàng ở QĐ 38006 `EXEC_FINISHED_AT` (14/12 15:58) | **Hoàn thành** | Khớp vòng 76 R04 (⊕ tại node QĐ xử lý → Đang thực hiện; Kết thúc → Hoàn thành) |
| 36754 18/QĐ-CC-HN (`d36-cay-36754.png`) | 36770 314/QĐ-DTNN | QĐ xử lý không có cờ; ⊕ ghi ở **QĐ cấp trên 36754** `EXEC_STARTED_BRANCHES=6` (03/12 09:41 — trước khi lập 36770 lúc 10:00) | Đang thực hiện | Đúng luật dữ liệu cũ đã có trong code: nhánh đã bắt đầu ở QĐ cấp trên ⇒ QĐ trong nhánh Đang thực hiện (`DocDecisionTreeService.java:1126`, `DocExecutionStatusService.java:1296-1311`, `branchMarkFromAncestors`) |
| 17184 E2E1114R2-KK-muoi-kk-KK (`d36-cay-17184.png`) | 18037 58/QĐ-HNN | QĐ xử lý và QĐ 17184 không có cờ; ⊕ ghi ở **QĐ Cục 17183** `EXEC_STARTED_BRANCHES=6` (15/11 11:17); nhánh đã có LNK/PNK/BKPN Đã duyệt | Đang thực hiện | Như dòng trên (⊕ ở QĐ cấp trên, luồng trước R04) |

- Cả 3 nhánh khớp luật đang chạy. Ca "QĐ xử lý Đã duyệt, nhánh đã có BBKK nhưng chưa bấm ⊕ ⇒ **Chưa thực hiện**": **DEV không có dữ liệu** — truy vấn QĐ xử lý Đã duyệt mà cả QĐ xử lý lẫn QĐ cha đều chưa có cờ ⊕/Kết thúc chỉ ra 18037, và 18037 lại được QĐ ông 17183 đánh dấu đã bắt đầu. Ca này dựa vào unit `DocExecutionStatusResolutionBadgeTest` 3/3 + spec FE `import-tree.store.qd-xl-badge-d36.spec.ts` (nằm trong lần Karma 192/192 bên dưới).
- Lưu ý để LEAD/BA biết (không sửa, ngoài phạm vi): với dữ liệu tạo theo luồng cũ (⊕ bấm ở QĐ kiểm kê / QĐ Cục trước khi chốt vòng 76 R04 ngày 11/12), QĐ xử lý tạo sau vẫn hiện "Đang thực hiện" dù chưa bấm ⊕ ở chính nó. Hiện tại code cố ý làm như vậy (kế thừa cờ từ QĐ cấp trên). Muốn đổi thì cần BA chốt.

## (3) AC-3 — chạy test trước khi nộp (cây làm việc lúc 14:3x)

| Bộ | Lệnh | Kết quả | Log |
|---|---|---|---|
| BE full | `gradlew :config-engine-service:test --no-daemon` | BUILD SUCCESSFUL 6m24s. XML `config-engine-service/build/test-results/test`: 437 tệp (đều ghi mới), **3314 tests, 0 failures, 0 errors, 69 skipped**. `DocExecutionStatusResolutionBadgeTest` 3/3, `GridMinRowsMessagesTest` 3/3 | `ac3-gradle-test.log` |
| FE Karma | `ng test dtnn --watch=false --karma-config=projects/dtnn/karma.ci.conf.js --include="**/process-tree/store/import-tree*.spec.ts" --include="**/*bckq*.spec.ts"` | **TOTAL: 192 SUCCESS** (14 tệp import-tree gồm `bckq-hang-thua-d35` và `qd-xl-badge-d36`, cùng `dynamic-document-workspace-bckq-thong-bao`) | `ac3-karma.log` |

- Lần chạy đầu bị hỏng vì môi trường, không phải do test: Gradle daemon dừng giữa chừng (lúc đó có Gradle khác cùng chạy trên `code/backend`), Karma dùng cấu hình mặc định thì ChromeHeadless mất kết nối (ping timeout). Chạy lại bằng `--no-daemon` / `karma.ci.conf.js` thì đạt như bảng trên.
- Lúc chạy test, thư mục làm việc có thay đổi chưa commit **không thuộc T-312** (BE: `DocApprovedSignerAdmin`, `DocHeaderGuards`, `SignRequestNotifier`, cùng test của chúng; FE: `dynamic-document-workspace.component.spec.ts` …). Tôi không đụng vào; kết quả test ở trên đã gồm cả các thay đổi đó.
