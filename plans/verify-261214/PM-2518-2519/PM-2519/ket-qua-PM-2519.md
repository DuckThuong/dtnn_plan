# PM-2519 — sửa msg khi để trống Tổ kiểm kê (BBKK)

Người làm: LINHDT101 (T-265, việc con T-262) · Ngày: 14/12/2026 · Chỉ đọc — không sửa code/docs, không ghi DB, không SIT, không push.

## Jira
- DTNN_2026_PM-2519 [Defect] "[DEV - BBKK] sửa msg khi để trống Tổ kiểm kê" — Open, High (đọc bằng `tools/dev-sql-runner/jira-search.js --issue`).
- Mô tả: để trống đang báo "Vui lòng thêm ít nhất 1 dòng cho Tổ kiểm kê." trong khi logic bắt có đồng thời Tổ trưởng và Thư ký. Mong muốn: thông báo đúng điều kiện nghiệp vụ, yêu cầu khai báo đồng thời Tổ trưởng và Thư ký.
- Đính kèm Jira: `sửa msg bbkk.png` (chưa mở ảnh).

## 1. Tái hiện
**Kết quả: CÓ tái hiện câu báo (ở trạng thái DEV hiện tại — câu đã là câu mới); KHÔNG tái hiện được câu cũ bằng giao diện vì DEV đã đổi lúc 13:33.**

- DEV http://10.15.24.72:8095, tài khoản `luong_chicuc3` (Chi cục KV3), 14/12 ~14:01.
- Đường đi: Quản lý nhập hàng → Lương thực → Nhập chênh lệch kiểm kê → mở QĐ `04/QĐ-CC-KV3` (id 37367, nhánh chưa có BBKK) → ⊕ "Thêm mới Biên bản kiểm kê" → để trống lưới Tổ kiểm kê → bấm **Lưu**.
- Hiện ra (toast + dòng đỏ dưới lưới): **"Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký."** Lưới Kết quả kiểm kê báo cùng lúc "Chưa có hàng để kiểm kê".
- Thêm 1 dòng Tổ trống rồi Lưu: vẫn đúng câu trên (dòng mà mọi ô trống không tính).
- Câu cũ "Vui lòng thêm ít nhất 1 dòng cho Tổ kiểm kê." khớp nguyên văn Jira + fallback code (mục 3). Phần này suy từ Jira/code, chưa chạy lại.

## 2. Bằng chứng
- Ảnh: `pm2519-to-kiem-ke-trong.png` (cùng thư mục) — không chứa màn đăng nhập/mật khẩu.
- API (Playwright network): chỉ `GET /config-engine/api/business-minutes/render?code=BBKK&method=NHAP_CLKK_DK&direction=IMPORT`, `POST .../business-minutes/grid-rows`, `POST .../business-minutes/field-options/batch` (đều 200). **Không có POST/PUT/DELETE lưu** — FE tự chặn ở bước kiểm trước khi gọi BE.
- Body response của `render` **chưa lưu được** (token không lấy được từ storage; gọi lại bằng fetch ra 401). Bằng chứng thay thế = nội dung cấu hình đọc từ DB (SELECT):
  - `DOC_TYPE_GRID` (BBKK): `STOCKTAKE_TEAM` MIN_ROWS=1, `STOCKTAKE_RESULT` MIN_ROWS=1, `ATTACHMENT` MIN_ROWS=0.
  - `DOC_FIELD_RULE` id **14164** — RULE_KIND=ACTION_POLICY, ô `DOC_NO`, APPLY_WHEN `DIRECTION = 'IMPORT'`, CREATED_BY `bbkk-to-kk-thieu-dong-261214`, CREATED_AT 14/12/2026 13:33:58, RULE_PARAM = `{"minRowsMessages":{"STOCKTAKE_RESULT":"Chưa có hàng để kiểm kê","STOCKTAKE_TEAM":"Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký."}}`.
  - `DOC_FIELD_RULE` 10875–10878 (`NH_TEAM_LEADER_COUNT` / `NH_TEAM_SECRETARY_COUNT`, MIN/MAX = 1): câu "{0}: phải có đúng 1 Tổ trưởng." / "...1 Thư ký." — luật khi Tổ CÓ dòng nhưng thiếu/thừa vai (chưa tái hiện trên giao diện).

## 3. Nguyên nhân gốc
Câu báo khi lưới thiếu dòng = câu chung "Vui lòng thêm ít nhất {MIN_ROWS} dòng cho {tên lưới}." trừ khi lưới có câu riêng trong ACTION_POLICY.`minRowsMessages`. BBKK chưa có câu riêng cho `STOCKTAKE_TEAM` nên rơi vào câu chung, trong khi luật thật (docs) là đúng 1 Tổ trưởng + 1 Thư ký.

- FE `code/fe-angular/projects/dtnn/src/app/features/document-dynamic/pages/dynamic-document-workspace/dynamic-document-workspace.component.ts`:
  - `:16128-16130` `minRowsMessageOf` đọc `actionPolicy().minRowsMessages[GRID_KEY]`;
  - `:16137-16155` `gridRowCountError` (lượt Lưu), fallback câu chung ở `:16154`;
  - `:12404-12411` báo theo từng lưới, cùng fallback ở `:12411`.
- BE `code/backend/config-engine-service/.../service/validation/DocFieldValidationService.java:263-275` (`validateGridRowCount`) + `GridMinRowsMessages.java` (đọc `minRowsMessages`), fallback key `businessMinutes.validation.grid.minRows` (`messages_vi.properties:117` "Vui lòng thêm ít nhất {1} dòng cho {0}.").
- DB: `DOC_TYPE_GRID` BBKK/`STOCKTAKE_TEAM` MIN_ROWS=1; trước 14/12 13:33 BBKK không có luật `minRowsMessages` nào.
- Docs `docs/business/.../quyet-dinh/chi-cuc-bb-kk.md`: `:60` "Bắt buộc có đúng 1 Tổ trưởng và 1 Thư ký (BA chốt vòng 17)"; `:152` "Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký". Docs chỉ quy định điều kiện, **không có câu chữ** ⇒ câu báo do dev đặt.
- Trạng thái đã sửa trên DEV: script `code/backend/config-engine-service/src/main/resources/db/update-nhap-hang-261214-bbkk-to-kiem-ke-thieu-dong.sql` (commit `890f7cb3e`, 13:38, nhánh `thuongtd6/feat/update-qlnh`) tạo rule 14164. Rule trên DEV có CREATED_AT 13:33 — trước giờ commit; tôi không biết ai chạy script.

## 4. Đề xuất sửa + câu báo
- **Câu báo đề xuất (bám nguyên văn bbkk:60,152): "Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký."** — nêu rõ cả 2 vai như Jira yêu cầu. Chính là câu DEV đang hiển thị ⇒ đề xuất GIỮ.
- Tầng sửa: **chỉ DB** (1 luật ACTION_POLICY `minRowsMessages.STOCKTAKE_TEAM`); FE/BE đã đọc sẵn khoá này, không cần đổi code.
- Phạm vi ảnh hưởng: chỉ BBKK (luật gắn ô `DOC_NO` của BBKK, APPLY_WHEN IMPORT); không đổi MIN_ROWS; không đụng loại chứng từ khác. Sau khi chạy cần `PUT /category/api/doc-type/refresh-cache` (DEV đã hiện câu mới nên cache đã làm mới).
- Việc còn lại để đóng issue: chạy script ở môi trường kế tiếp (SIT/UAT) — chưa kiểm (ràng buộc không SIT). Script 261126b (câu "Chưa có hàng để kiểm kê") sẽ tự bỏ qua sau script này.
- Test nên thêm: (1) BE `GridMinRowsMessagesTest` — hiện chỉ có case WEIGH/WORK, chưa có `STOCKTAKE_TEAM`; (2) FE spec `gridRowCountError` với `minRowsMessages.STOCKTAKE_TEAM` (mẫu `dynamic-document-workspace-grid-order.spec.ts`); (3) e2e DEV: Tổ trống / Tổ có 1 dòng trống → đúng câu mới.
- Lưu ý ngoài phạm vi: Tổ CÓ dòng nhưng thiếu/thừa vai do luật 10875–10878 báo ("{0}: phải có đúng 1 Tổ trưởng." / "...1 Thư ký.", 2 câu tách theo vai) — [Unverified] chưa chạy trên giao diện; nên để BA/Tester xác nhận có cần gộp thành 1 câu như trường hợp trống không.
- Cập nhật cho `mapping-jira-docs-NHAP-chua-kiem.md`: dòng PM-2519 còn ghi "Chưa xử lý/Open" nhưng DEV đã có câu mới từ 14/12 13:33.

## 5. Xác nhận không ghi dữ liệu
- Không có request POST/PUT/DELETE nào tới API lưu (mục 2); form chưa lưu, đóng trình duyệt không xác nhận rời trang.
- DB DEV: `SELECT COUNT(*) FROM DOC_HEADER WHERE DOC_TYPE_CODE='BBKK' AND CREATED_AT >= 14/12 ~13:54` = **0**.
- Chỉ dùng SELECT qua MCP oracle; không sửa code/docs, không commit, không push, không SIT.
- Mật khẩu không ghi trong tệp này hay ảnh.
- Lưu ý quy trình: tôi bấm Lưu trực tiếp mà KHÔNG bật chặn POST/PUT/DELETE bằng Playwright route như brief gợi ý; không có rủi ro ghi thực tế vì form còn thiếu nhiều trường bắt buộc (kho, kết quả kiểm kê) và Tổ trống, nhưng lần sau nên bật chặn.
