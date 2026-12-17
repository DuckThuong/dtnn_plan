# T-287 [D1] — Kết quả E2E chốt tháng trên DEV (15/12/2026 10:53–10:56)

Môi trường: BE config-engine local :8104 (HEAD `ccdce293f`, chứa `3390d66c1`; cây làm việc có thay đổi chưa commit của việc khác — vùng serial voucher, không chạm D1), FE local :4400 (`ng serve dtnn` + `evidence/T-287/proxy.e2e.json`: config-engine/import/export → localhost:8104, còn lại → gateway DEV). Công tắc do LEAD bật (`3b918872d36e`): AP_DOMAIN 5454/5455, PERIOD_LOCK 13 (90070 · XNH · 12/2026 · LOCKED).

Script: `e2e-d1.playwright.mjs` (Chrome hệ thống, `PW_CHANNEL=chrome`). Log: `e2e-run-b1b3.log`, `e2e-run-b2.log`. Mật khẩu/token không ghi ra tệp.

| Bước | Tài khoản | Thao tác | Kết quả | Đánh giá |
|---|---|---|---|---|
| 1 | KV2 (người lập) | GET 37255 | 200, `periodLockedReason` = "Dữ liệu tháng 12/2026 đã chốt, không thể thực hiện.", `canReject=false`, `canChangeSigner=false` | ĐẠT (AC-1 đã chốt) |
| 1 | Quản trị | GET 32104 | 200, không có `periodLockedReason`, `canChangeSigner=true` | ĐẠT (AC-1 chưa chốt ⇒ cho) |
| 1 | Quản trị | GET 37255 | 200, `periodLockedReason` rỗng, `canReject=false`, `canChangeSigner=false` | Đúng thiết kế: quản trị vốn không có quyền nút nào trên 37255 (signer-admin 400 do quyền) ⇒ không có nút để khoá ⇒ không trả câu báo (`DocHeaderServiceImpl#applyPeriodLock`) |
| 3 | Quản trị | PUT 37255/reject | 400 `BUSINESS_VALIDATION_FAILED`, detail = câu chốt | ĐẠT (BE chặn dù bỏ qua FE) |
| 3 | Quản trị | PUT 37255/reassign | 400 `BUSINESS_VALIDATION_FAILED`, detail = câu chốt | ĐẠT |
| 3 | Quản trị | PUT 37255/signer-admin | 400, detail = câu thiếu quyền (kiểm quyền chạy trước kiểm chốt) | Không kết luận được về chốt tháng qua E2E; phủ bằng unit `DocSignerAdminServiceTest` |
| 3 | — | DB sau bước 3 | 37255 `ChoDuyet`, 32104 `ChoDuyet` | ĐẠT (không ghi) |
| 2 | KV2 | UI mở 37255 | Khung `period-locked-notice` đúng câu; không có nút Đổi người ký; Từ chối khoá/ẩn | ĐẠT — `anh/b2-37255-da-chot.png` |
| 4 | — | UI 32104 mở hộp thoại rồi Huỷ | KHÔNG chạy (quản trị không có quyền Từ chối trên 32104; ca chưa chốt đã có ở bước 1) | Bỏ |
| 5 | HN | UI 37255 bằng tài khoản Chi cục đi | KHÔNG chạy — chưa có biến tài khoản HN trong `phong/bi-mat.env` | Bỏ; AC-2 phủ bằng unit `DocPeriodLockGuardTest#ac2CrossUnitDocOnlyChecksIssuingBranch` + bước 1/2/3 (37255 là ĐCNB, Chi cục đi 6 kỳ 12/2026 OPEN mà vẫn chặn ⇒ chỉ xét Chi cục lập) |

## Sau HOÀN (LEAD `b20d4a309adb`, COMMIT)

SELECT kiểm lại 15/12/2026 (DB DEV `dtnn_business`): PERIOD_LOCK dấu `E2E-261215-d1` = **0**, AP_DOMAIN dấu `E2E-261215-d1` = **0**, PERIOD_LOCK tổng = **5** (5 dòng gốc 1,2,10,11,12). Công tắc LATCH_DATA_GUARD/ENABLED về TẮT (cache AP_DOMAIN ~60s).
`GET 37255` sau hoàn: KHÔNG chạy lại — BE local :8104 đã tắt; với công tắc TẮT, `DocPeriodLockGuard#lockedReason` trả null (`reader.guardEnabled()` false) — phủ bằng unit `DocPeriodLockGuardTest`.

## Quyết định ghi nhận

- Quản trị GET 37255 không có `periodLockedReason`: KHÔNG phải lỗi — quản trị không có nút Từ chối / Chuyển ký / Đổi người ký nào trên 37255, `applyPeriodLock` chỉ đọc kỳ chốt khi còn ít nhất một nút bị ảnh hưởng (LEAD đồng ý, không sửa).
- `signer-admin` trên 37255 bị chặn bởi kiểm quyền trước kiểm chốt tháng ⇒ nhánh chốt tháng **phủ bằng unit** (`DocSignerAdminServiceTest`, `DocApprovedSignerAdminTest`).

## Test (15/12/2026, HEAD BE `bdc50ba67`, FE `bb59c438`)

- BE `gradlew :config-engine-service:test` (lọc D1): DocPeriodLockGuardTest 26, DocHeaderServiceImplPeriodLockTest 9, DocSignerAdminServiceTest 22, DocApprovedSignerAdminTest 11, DocSignerReassignServiceTest 5, DocFormRenderService* 26 ⇒ **99 test, 0 fail, 0 error**.
- FE `ng test dtnn --include dynamic-document-workspace.component.spec.ts` ⇒ **135/135 SUCCESS**.

## Sonar tĩnh (không có server Sonar trong repo — rà theo rule)

- BE: `d4b2ad50e` đã sửa S1213 (field trước method) và FQN `@Autowired` trong `DocPeriodLockGuard`. 4 setter `setPeriodLock(...)` dùng FQN trong DocFormRenderService / DocSignerAdminService / DocSignerReassignService / DocApprovedSignerAdmin theo đúng mẫu setter tuỳ chọn sẵn có của các lớp đó (vd field `reassign` FQN ngay bên dưới trong DocFormRenderService) — giữ nhất quán với lớp, chấp nhận. Không có S1192 (chuỗi lặp), S3776 (độ phức tạp) mới: các hàm thêm ≤ 10 dòng, câu báo lấy qua `messageHelper` (`MSG_LOCKED`).
- FE: `biome lint --log-level=error` trên 2 tệp .ts D1 ⇒ **0 error** (75 warning có sẵn trong tệp, các dòng D1 thêm không dính rule nào).

## Danh sách mọi chỗ kiểm tháng chốt (AC-3, BE HEAD `bdc50ba67`)

Lõi dùng chung `config-engine-service/.../service/impl/DocPeriodLockGuard.java`:
- `:68` `requireOpen(DocHeader)` — chứng từ đã lưu; `:78` `requireOpen(existing, mergedAttrs, …)` — sửa; `requireOpenForNew` / `requireOpenNewState` — tạo / trạng thái mới
- `:126` `issuingBranches` — liên đơn vị (ĐCNB) bỏ Chi cục kho đi, chỉ xét Chi cục lập (AC-2)
- `:145` `lockedReason` — đường đọc; `:164` `lockedMessage` — luật chung cho cả chặn và đọc

Điểm gọi — `service/impl/DocHeaderServiceImpl.java`:
- `:241` `requirePeriodOpen` (bọc null) · `:251` `applyPeriodLock` (đường đọc, gọi ở `:1268`)
- `:809`, `:842` create (`requireOpenForNew`) · `:999`, `:1038` updateMinutes
- `:1372` submit · `:1858` completeHandSigned · `:1924` approve · **`:1994` reject (mới D1)** · `:2092` cancel

Điểm gọi — `service/approval/`:
- `DocSimSignFlow.java:76` requirePeriodOpen, gọi `:95` prepare, `:125` complete (ký SIM)
- **`DocSignerReassignService.java:65`** reassign / Chuyển ký (mới D1)
- **`DocSignerAdminService.java:183`** doChange / Đổi người ký Chờ duyệt (mới D1)
- **`DocApprovedSignerAdmin.java:116`** change / Đổi người ký bản Đã duyệt (mới D1)
- **`service/DocFormRenderService.java:94`, `:352`** cờ canReject/canReassign/canChangeSigner + periodLockedReason trên form render (mới D1)

FE `fe-angular/projects/dtnn/src/app/features/document-dynamic/pages/dynamic-document-workspace/`:
- `dynamic-document-workspace.component.ts:960` `periodLockedReason()`, `:2802`/`:2854` nhận từ BE (chỉ hiển thị, không tự tính)
- `dynamic-document-workspace.component.html:659` khung `period-locked-notice`

## Commit (chưa push)

BE `3390d66c1` fix [D1] · `d4b2ad50e` refactor [D1] Sonar · `105049236` chore [D1] script BẬT/HOÀN. FE `699b93c7` fix [D1].
