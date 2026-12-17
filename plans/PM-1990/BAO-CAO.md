# PM-1990 — BBĐC ĐCNB Đã duyệt: "Đổi người ký" chỉ hiện khi người được Hủy bị khóa / rời đơn vị (T-205)

Ngày: 11/12/2026 · backend HEAD `da1b73145`, nhánh `thuongtd6/feat/update-qlnh`.

**Kết luận:** code đã đúng yêu cầu ở màn chi tiết (đã có từ commit `936c7b4bc` + `3e1383a70` ngày 10/12); không phải sửa code nghiệp vụ. Việc này chỉ thêm 2 test mang mã AC. Một điểm lệch giữa docs và hành vi ở **menu ⋮ của danh sách** — xem mục "Điểm cần BA chốt".

## AC-1 — Đối chiếu yêu cầu ↔ code

| Yêu cầu (nguồn) | Code BE | Code FE |
|---|---|---|
| Đã duyệt: chỉ Quản trị kho Đổi người ký, và chỉ khi người được Hủy **bị khóa TK** hoặc **rời đơn vị** (`quy-uoc-ql-nk.md:95`, `:134`, `:205`, `:219`; BA vòng 60 R03) | `DocApprovedSignerAdmin.canChange` `:79-85` (QTK của nhánh + `standing != ACTIVE`); `changeableState` `:130-134` (nhập, Đã duyệt, không QLCL, chưa khoá Hủy); cờ gán vào chi tiết `DocHeaderServiceImpl.applyCancelUserAdmin` `:2884-2893` | Nút `data-testid="approved-signer-button"` `dynamic-document-workspace.component.html:398-411`; điều kiện `canChangeCancelUser()` `…component.ts:896-898`, nạp cờ `:2845` |
| *Bị khóa* = tài khoản ngừng hoạt động (`SYNC_USER.STATUS`); *rời đơn vị* = không còn quyền **Xem** ở kho của chứng từ; mất quyền thao tác mà còn Xem thì không tính (`quy-uoc-ql-nk.md:95`, vòng 65) | `CancelDelegation.standing` `:196-211` (`ACTIVE_SQL :76`, `VIEWS_SQL :87-91` gồm kho tổ tiên + kho con) | — |
| BBĐC ĐCNB: người được Hủy là người ký bên giao ở Chi cục khác ⇒ xét quyền ở **kho của bước ký cuối**, không theo Chi cục nhận | `DocApprovedSignerAdmin.cancelUnits` `:217-220`, `ownStepOrg` `:223-230` (commit `3e1383a70`) | — |
| Chờ duyệt: Đổi người ký riêng, không lẫn (`quy-uoc-ql-nk.md:203`) | `DocSignerAdminService.isChangeableState` `:218-221` chỉ Chờ duyệt | `document-list-change-signer-action.ts:11-27` (menu ⋮ danh sách, chỉ khi BE trả `canChangeSigner`) |
| Gọi đổi: bắt buộc lý do, lưu vết, người mới chỉ Hủy | `DocApprovedSignerAdmin.change` `:103-127`, `requireChangeable` `:137-152` | popup `approved-signer-dialog` (không đổi) |

## AC-2 — Người được Hủy còn hoạt động + còn quyền kho ⇒ KHÔNG có "Đổi người ký"

Local: FE `localhost:4400` + BE config-engine `localhost:8104` + bpm-service `localhost:8086`, đăng nhập `admin_dtnn`, chỉ đọc (mọi POST/PUT/DELETE bị chặn ở tầng route, `BLOCKED []`).

BBĐC `BBDC/0881/2026/CC-HN` (id 23441, `NHAP_VT_DCNB`, Đã duyệt, ký trong hệ thống):
- API chi tiết local: `canChangeCancelUser=false`, `cancelUser=linhdt101`, `cancelLocked=false`. Màn chi tiết: **không có** nút "Đổi người ký" (`approvedSignerButton=0`). Ảnh: `anh/PM1990-local-admin_dtnn-23441.png`.
- SELECT đối chiếu (cùng điều kiện `CancelDelegation.standing`, DEV, chỉ đọc): kho giao `DELIVERER_WAREHOUSE_ID=10` (Điểm kho Đông Anh), kho nhận `RECEIVER_WAREHOUSE_ID=9`; `linhdt101`: `SYNC_USER.STATUS=1`, `WAREHOUSE_PERMISSION` kho 10 `CAN_VIEW=1, CAN_EDIT=1, STATUS=1` ⇒ ACTIVE_CNT=1, VIEW_CNT=1 ⇒ `Standing.ACTIVE` ⇒ không có nút. (Người này không có quyền ở kho nhận 9 — đúng ca mà `3e1383a70` sửa: nếu xét theo Chi cục nhận thì sẽ bị coi nhầm là rời đơn vị.)
- Menu ⋮ danh sách (BE `search`, local): `canChangeSigner=false` cho dòng này — không có "Đổi người ký".
→ **Đạt.**

## AC-3 — Bị khóa / rời đơn vị vẫn hiện nút

E2E local có dữ liệu thật (không phải chỉ unit test):

| Ca | Chứng từ | SELECT đối chiếu | API chi tiết local | Màn chi tiết local |
|---|---|---|---|---|
| Rời đơn vị | `BBDC/1022/2026/CC-HN` (id 36393, ĐCNB, Đã duyệt) | `qa1201.lt2a.tdkgiao`: STATUS=1, **không có dòng `WAREHOUSE_PERMISSION` nào**; kho giao 91846 ⇒ VIEW_CNT=0 ⇒ `LEFT_UNIT` | `canChangeCancelUser=true`, `cancelLocked=false` | **Có** nút "Đổi người ký" (`approvedSignerButton=1`). Ảnh: `anh/PM1990-local-admin_dtnn-36393.png` |
| Bị khóa | `BBDC/0021/2026/CC-HN` (id 936, ĐCNB, Đã duyệt) | `truongdiemkho.phucly`: `SYNC_USER.STATUS=0` ⇒ `LOCKED` | `canChangeCancelUser=true`, `cancelLocked=false` | **Có** nút (`approvedSignerButton=1`) |

Ngoài ra chạy A/B với BE DEV (FE local trỏ DEV, chỉ đọc): 23441 không nút, 36393 có nút — **trùng** kết quả local, nên DEV hiện đã chạy bản có `3e1383a70` [Inference: dựa vào kết quả trùng, tôi không đối chiếu phiên bản build DEV].

Unit test: `DocApprovedSignerAdminTest` (BE) — test sẵn `nutChiHienKhiNguoiDuocHuyBiKhoaHoacRoiDonVi`, `buocBenGiaoKhaiKhoRiengXetRoiDonViTheoKhoCuaBuoc`; **thêm mới** `ac2BbdcDcnbNguoiDuocHuyConHoatDongVaConQuyenKhoGiaoThiKhongCoNut` và `ac3BbdcDcnbNguoiDuocHuyBiKhoaHoacRoiDonViKhoGiaoThiVanCoNut`.
→ **Đạt.**

## AC-4 — Sửa + test

- Code nghiệp vụ: không sửa (không thiếu điều kiện ở màn chi tiết).
- Test thêm: 2 test AC-2/AC-3 trong `config-engine-service/src/test/java/.../service/approval/DocApprovedSignerAdminTest.java`.
- Chạy: `./gradlew :config-engine-service:test --tests "*DocApprovedSignerAdminTest" --tests "*DocSignerAdminServiceTest"` → BUILD SUCCESSFUL; `DocApprovedSignerAdminTest` 11/11, `DocSignerAdminServiceTest` 20/20, 0 fail / 0 error / 0 skipped.
- DEV chỉ SELECT + mở trang chế độ xem, không Lưu / Gửi; không commit. Đã tắt FE/BE/bpm local sau khi chạy.

## Điểm cần BA chốt (không tự định nghĩa)

`quy-uoc-ql-nk.md:205` (bảng **Trên danh sách**, dòng Đã duyệt) ghi "Quản trị kho: Đổi người ký, chỉ khi người được Hủy bị khóa TK / rời đơn vị". Hiện **menu ⋮ của danh sách không bao giờ hiện** mục này ở dòng Đã duyệt, kể cả ca bị khóa / rời đơn vị: BE `search` trả `canChangeSigner=false` cho id 36393 và 936 (`DocSignerAdminService.isChangeableState :218-221` chỉ nhận Chờ duyệt), `row-flags` chỉ có `cancelLocked`, `cancelUser`; nút chỉ có ở màn chi tiết. Câu hỏi cho BA: dòng `:205` có nghĩa Đổi người ký phải có cả ở menu ⋮ danh sách cho Đã duyệt, hay chỉ ở màn chi tiết (`:219`)? Nếu cả danh sách thì cần thêm cờ vào `row-flags` (mỗi dòng thêm tra `SYNC_USER` + `WAREHOUSE_PERMISSION` → ảnh hưởng hiệu năng trang) — đề xuất của dev: chỉ ở chi tiết, sửa chữ `:205` cho khớp.
