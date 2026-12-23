# #21 CHAN-DI phía Quản trị kho Chi cục ĐI — kết quả rà 23/12/2026

Việc tách ra sau commit `d420287a4` (phía đơn vị đến đã xong): nghi nguồn ứng viên gốc của `lib-approval`
(`SignerReassignService.adminContextFor` → `plan.editors()`) chỉ tính theo kho của chứng từ (Chi cục nhận), nên Quản trị kho Chi cục đi
lọc xong thì danh sách rỗng, và `adminReassign` từ chối người của Chi cục đi.

## Kết luận: không phải lỗi code — `lib-approval` không cần sửa

- `SignerPlanService.editorsOf(target)` lấy người chọn tay ở kho của hồ sơ **và mọi kho riêng theo bước** (`target.getStepOrgIds()`).
- `DocApprovalEngineAdapter.stepOrgIds` (config-engine) đưa bước khai `orgField` vào map với kho ở ô đó ⇒ bước bên giao
  (`orgField=DELIVERER_WAREHOUSE_ID`) có kho bên giao ⇒ `plan.editors()` gồm cả cán bộ có quyền Xem ở điểm kho bên giao / Chi cục đi.
- Các bước bên giao đều vai cấp SITE, không phải vai Chi cục trưởng ⇒ không vào nhánh lọc `branchScope` theo Chi cục của chứng từ
  (`isBranchLeaderRole`). Đối chiếu bản đang chạy trên DEV (`ACT_RE_PROCDEF` bản mới nhất) khớp repo:

| Quy trình (DEV) | BBGN_k2 Bên bàn giao | BBDC_k2 Đại diện bên giao |
|---|---|---|
| NHAP_VT_DCNB v29 | PRESERV_TECH @ SITE, orgField DELIVERER_WAREHOUSE_ID | SITE_HEAD @ SITE, orgField DELIVERER_WAREHOUSE_ID |
| NHAP_LTM_DCNB v50 | như trên | như trên |
| NHAP_LTM_DCGCC v26 | như trên | (không có) |

- Lọc tiếp theo Chi cục đi (`DocSignerAdminService.originRoleScope`, `d420287a4`) và `adminReassign` cùng dùng danh sách này ⇒ người
  Chi cục đi đúng vai chọn được.

Test thêm (không sửa code thư viện): `SignerPlanServiceTest.chanDiStepWithOwnWarehouseAddsTheDeliveringSiteEditors` — bước bên giao có
`stepOrgIds` ⇒ `plan.editors()` gồm cán bộ kho bên giao, mặc định bước tra theo kho bên giao. `:library:lib-approval:test` 475/0.

## Vì sao 23/12 thấy "57 ứng viên toàn CC-HN" (BBGN 23348) — do dữ liệu DEV

- BBGN 23348: `DELIVERER_WAREHOUSE_ID` = 13 (Điểm kho Hòa Vang → Dự trữ Đà Nẵng 8 → Cục 5), `RECEIVER_WAREHOUSE_ID` = 9 (Phúc Lý, CC-HN).
- Trên DEV, cả cây Dự trữ Đà Nẵng chỉ có **1** người có quyền Xem: `dinhthithuhuyen` (Chuyên viên, không vai ký), gán ở kho 23 — không
  phải tổ tiên của kho 13 ⇒ `editors(13)` rỗng ⇒ ứng viên chỉ còn người CC-HN; sau lọc Chi cục đi ⇒ 0 người.
- Không có tài khoản Quản trị kho CC-DN ⇒ không E2E được phía này. Muốn E2E cần: Phân quyền kho (Xem) cho cán bộ CC-DN có chức vụ vai
  PRESERV_TECH / SITE_HEAD tại Điểm kho Hòa Vang hoặc Dự trữ Đà Nẵng, và 1 tài khoản Quản trị kho CC-DN.
