# T-430 — BKCH hình thức khác bỏ qua chân GIÁM SÁT khi ô Giám sát nhập tay (E2E local 17/12/2026)

Môi trường: FE web DEV + **BE config-engine LOCAL :8104** (bản sửa) + **bpm-service LOCAL :8086** (dùng DB DEV), tài khoản `luong_chicuc3`. Kịch bản `d5.cjs`, `t430-submit.cjs`, `t430-dcnb.cjs` cùng thư mục. Đã dừng BE/BPM local sau khi chạy.

## Sửa
- `ApprovalTarget.skipStepRoles` (lib-approval): vai bị bỏ HẲN ở hồ sơ — `TaskAssigner` không giao, `SignerPlanService.plan` bỏ khỏi kế hoạch (popup + cổng Gửi duyệt), `ApproverResolver.skipsStep/allowsNoHolder` để engine hoàn tất bước qua `assignNext`.
- `DocApprovalEngineAdapter.skipStepRoles`: `BKCH` + IMPORT + không phải `NHAP_DCNB/NHAP_DCGCC` + không QLCL ⇒ `{SUPERVISOR}`; gắn vào `target(...)` và `previewTarget(...)`.
- Không đổi BPMN / DB.

## AC-1 — ĐẠT (response + DB)
BKCH 38249 `BKCH/0008/2026/CC-KV3` (NHAP_KHAC, kho 91891, `SUPERVISOR_NAME`="T430 Nguyen Giam Sat Nhap Tay").
- `GET signer-plan`: chỉ còn `BKCH_k0 NGƯỜI GIAO` + `BKCH_k2 THỦ KHO` (không còn `BKCH_k1 GIÁM SÁT`).
- `PUT signers {BKCH_k2:"thukho_kv3"}` 200 → `PUT submit {"signSubmitMode":"INTERNAL"}` **HTTP 200**, `approvalStatus=ChoDuyet`, `signSubmitMode=INTERNAL`. (Trước khi chọn Thủ kho: 400 `Bước ký "THỦ KHO" chưa xác định được người ký: vai KEEPER có nhiều người giữ` — lỗi hợp lệ do kho có 2 thủ kho, không phải GIÁM SÁT. Trên BE DEV cùng ca là 400 `Bước ký "GIÁM SÁT" chưa có người giữ vai`.)
- DB `DTNN_BUSINESS.ACT_RU_TASK` (proc `b5e981d6-f9d7-11f1-90b6-84470964e739`): 1 task mở `BKCH_k2 THỦ KHO` assignee `thukho_kv3`. `ACT_HI_ACTINST`: `BKCH_k0` và `BKCH_k1` kết thúc cùng giây, ASSIGNEE_ null (bỏ qua); `DOC_SIGNATURE` 0 dòng cho 38249.

## AC-2 — ĐẠT bằng test BE (E2E KHÔNG làm được)
Test khoá cả 2 ca:
- `DocApprovalEngineAdapterSkipNoAccountTest#t430_…`: BKCH NHAP_KHAC / NHAP_DTHAU / method null ⇒ {SUPERVISOR}; NHAP_DCNB, NHAP_DCGCC, EXPORT, loại khác ⇒ rỗng.
- `SignerPlanServiceTest#t430_…`: có khai ⇒ k0,k2; không khai / cờ skipNoAccount tắt ⇒ k0,k1,k2.
- `TaskAssignerTest`: bỏ qua ⇒ không giải người ký; không khai ⇒ giao Giám sát như cũ.

Chưa E2E được ca ĐCNB: `signer-plan` của BKCH ĐCNB có sẵn (37012, 37098) trả 400 "Không tìm thấy chứng từ" với `luong_chicuc2` và `admin_dtnn` (phạm vi quyền xem). [Unverified] chưa thử tài khoản người lập (`thukho_luong`, không có mật khẩu trong tệp phòng).

## AC-3
Unit test: lib-approval + config-engine-service/approval (xml `build/test-results`: 72 tệp, 772 test, 0 fail/error).
**Chưa commit**: hook chặn lệnh git ghi ở thư mục chung `code/backend` (thành viên không đổi kho); 8 tệp đang ở working tree nhánh `thuongtd6/feat/update-qlnh`, chờ LEAD/trưởng team lo phần git.

## Dữ liệu tạo trên DEV
BKCH 38249 (ChoDuyet, process `b5e981d6-…`, task THỦ KHO chờ `thukho_kv3`) — tester/LEAD Từ chối/Hủy nếu cần dọn.
