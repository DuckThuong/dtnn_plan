# E2E LOCAL 23/12/2026 — luồng ký QLNH: PM-2561 · CHAN-DI (Q16.1)

Môi trường: FE local :4400 (proxy DEV), config-engine local :8104 (java PID 21788, khởi động 23/12 09:23; class `DocTransferOrigin` có `BBGN`, `DocSignPermission` có `independentSignSlots`; nhánh `thuongtd6/feat/update-qlnh` chứa `5ddf8fdeb` và `be1a42476`), DB DEV chỉ đọc. Harness `e2e1223.cjs`, `CE_LOCAL=http://localhost:8104`. Bảng task Flowable thật: `DTNN_BUSINESS.ACT_RU_TASK`.
Mỗi lần chạy, script cũng gọi thẳng BE DEV (`BASE/config-engine/api/...`) để so sánh. Mọi ca: LOCAL = DEV. [Unverified] DEV có thể đã có hai commit này. Tôi không kiểm được bản đang deploy trên DEV.

| Việc | Kết quả |
|---|---|
| PM-2561 | **ĐẠT** (phần chỉ đọc: `canReject` + nút FE). Phần gọi API Từ chối thật: **KHÔNG CHẠY ĐƯỢC** (lý do ở mục 1.3) |
| CHAN-DI | **KHÔNG ĐẠT**: Đổi người ký ở chân Đại diện bên giao của BBGN chưa áp luật "chân đơn vị đi". BKCH vẫn chạy như cũ |

## 1. PM-2561 — chứng từ nhập có các chân ký độc lập

### 1.1 Dữ liệu (SELECT)
```sql
select h.doc_header_id, h.doc_type_code, h.doc_no, t.task_def_key_, t.assignee_, s.sign_role signed_step
from doc_header h
join dtnn_business.act_ru_task t on t.proc_inst_id_ = h.process_instance_id
join doc_signature s on s.owner_table='DOC_HEADER' and s.owner_id=h.doc_header_id and s.sign_result='SIGNED'
 and s.created_by = t.assignee_ and s.sign_role <> t.task_def_key_
where h.approval_status='ChoDuyet' and h.status=1;
```
Có 3 nhóm. Nhập không QLCL: PNK 6460 (admin_dtnn đã ký PNK_k1, đang giữ PNK_k2) và LNK 11840 (đã ký LNK_k1, đang giữ LNK_k2). QLCL: BBNDK_CL 2201 (đã ký k1 và k2, đang giữ k3; loại này có luật `QUALITY_POLICY`). Xuất: LXK 9336 và 5520 (đã ký LXK_k1, đang giữ LXK_k2).

### 1.2 Kết quả (admin_dtnn; `a-reject-ro.cjs`, `log-a2.txt`, `log-a3.txt`)
| id | loại | canSign | canReject | signedByCurrentUser | Nút Từ chối trên FE local | Kỳ vọng |
|---|---|---|---|---|---|---|
| 6460 | PNK nhập | true | **true** | true | hiện, **bấm được** (`out/a-6460.png`) | ĐẠT |
| 11840 | LNK nhập | true | **true** | true | hiện, **bấm được** (`out/a-11840.png`) | ĐẠT |
| 2201 | BBNDK_CL (QLCL) | true | **false** | true | hiện nhưng **khoá** (`disabled=""`, `out/a-2201.png`) | ĐẠT (QLCL giữ luật cũ) |
| 9336, 5520 | LXK xuất | **false** | false | true | không có nút Từ chối/Phê duyệt | Không đối chứng được: `canSign=false`, nên không xét tới luật đã ký |

CE_LOCAL hits: 22 / 21 / 14 lượt (chi tiết, render, field-options). BLOCKED `[]`. Tôi không bấm Từ chối.
[Inference] Kết quả `canReject=true` ở 6460 và 11840 khớp với nhánh `independentSignSlots`. Tôi không có bản build cũ để chạy cùng chứng từ, nên chưa loại trừ được 2 đường khác cũng trả `true`: `approveBlocked` và luật R64 (người lập ở chân không có tài khoản).

### 1.3 API Từ chối thật — KHÔNG CHẠY ĐƯỢC
- Tôi tạo LNK 38555 (LNK/3169/2026/CC-HN), chép từ 37466, số lượng 1 (`b-tao-tuchoi.cjs`, `log-b.txt`, `tao-moi.tsv`). Kế hoạch ký: LNK_k1 = Người viết (admin_dtnn), LNK_k2 = Phòng TCKT, LNK_k5 = Thủ trưởng.
- `PUT /38555/signers {"LNK_k2":"admin_dtnn"}` trả 400: "admin_dtnn không thuộc phòng/đơn vị hoặc không giữ vai ký của bước này". Ở LNK_k2, không tài khoản test nào (thuong_test, admin_dtnn, luong_*, thukho_kv3) có trong danh sách ứng viên. Vì vậy không dựng được ca "cùng một user ký chân 1 rồi Từ chối ở chân 2".
- Đã xoá nháp: `DELETE /business-minutes/delete/38555` trả 200. DB: STATUS=0, DuThao. Tôi không Gửi duyệt.
- Muốn chạy ca này cần một tài khoản vừa lập được LNK vừa giữ vai CHIEF_ACCOUNTANT ở Chi cục đó (ví dụ loại tài khoản `ketoantruong` đã lập LNK 38309). Cần anh cấp mật khẩu.

## 2. CHAN-DI — chân đơn vị đi gồm BBĐC, BBGN (Đại diện bên giao) và BKCH (Người giao)

### 2.1 Dữ liệu (SELECT theo đúng `DocTransferOrigin.ORIGIN_ROWS`, bỏ điều kiện trạng thái)
Chứng từ ĐCNB giữa 2 Chi cục đang Chờ duyệt:
- **BBGN 23348** (BBGN/0839/2026/CC-HN, NHAP_DCNB / NHAP_VT_DCNB v17). Đơn vị đến: CC-HN (6). Chi cục đi: CC-DN (8). Bước mở: `BBGN_k2` "BÊN BÀN GIAO", người giữ qa10.mudk.thukho.hv. DELIVERER_WAREHOUSE_ID = 13 (Điểm kho Hòa Vang, CC-DN). BPMN v17 trên engine khai BBGN_k2 có `signRole=PRESERV_TECH`, `scopeLevel=SITE`, `orgField=DELIVERER_WAREHOUSE_ID`.
- BKCH 37125 và 37255 (CC-KV2 nhận, Chi cục đi CC-HN). Bước mở: `BKCH_k0` Người giao.
- Không có BBĐC nào đang Chờ duyệt ở bước bên giao.

Quyền kho (WAREHOUSE_PERMISSION, CAN_VIEW=1) của các tài khoản test:
- admin_dtnn: CC-HN và CUC-TEST (nút Cục)
- luong_chicuc2, luong_totruong: CC-KV2
- luong_chicuc3: CC-KV3
- thuong_test, thukho_kv3: không có quyền ở cấp Chi cục

**Không tài khoản nào là Quản trị kho CC-DN**, nên không có người đăng nhập ở vai "Quản trị kho Chi cục đi" cho BBGN 23348.

### 2.2 Kết quả (`c-chandi-ro.cjs` / `log-c.txt`, `d-doi-nguoi-ky-ui.cjs` / `log-d.txt`, `e-ung-vien.cjs` / `log-e.txt`)
| User | Chứng từ | Mở chi tiết | Đổi người ký (`/signer-admin/options`) | Việc của tôi | Kỳ vọng · kết luận |
|---|---|---|---|---|---|
| admin_dtnn (QTK CC-HN = **đơn vị đến**) | BBGN 23348 | 200, `canChangeSigner=true`, có nút Đổi người ký | **200**: popup "Cấp đang chờ: BÊN BÀN GIAO", 57 ứng viên **đều thuộc CC-HN** (Nhà kho A2 27, Điểm kho Phúc Lý 19, DTNN khu vực I 11), không có ai ở Hòa Vang/CC-DN (`out/d-admin_dtnn-23348-doi-nguoi-ky.png`) | không có thẻ | Theo vòng 79 R05 và Q16.1, đáng lẽ phải trả 400 "Chỉ Quản trị kho của Dự trữ Đà Nẵng mới có quyền thay đổi người ký tại bước Bên bàn giao". **KHÔNG ĐẠT** |
| admin_dtnn (QTK CC-HN = **Chi cục đi**) | BKCH 37125 / 37255 | 200 | 200, bước BKCH_k0 NGƯỜI GIAO (37125 có 0 ứng viên; 37255 có 304) | **có thẻ** | ĐẠT (luật BKCH giữ nguyên sau khi đổi sang `sourceSiteSteps`) |
| luong_chicuc2 (QTK CC-KV2 = đơn vị đến) | BKCH 37125 / 37255 | 200 | 400 "Chỉ Quản trị kho của DTNN khu vực I mới có quyền thay đổi người ký tại bước Người giao" | không có thẻ | ĐẠT |
| luong_chicuc2, luong_chicuc3, thuong_test | BBGN 23348 | 400 "Không tìm thấy chứng từ…" | 400 | không có thẻ | Đúng: các user này không thuộc CC-HN và CC-DN |
| thuong_test, luong_chicuc3 | BKCH 37125 / 37255 | 400 | 400 | không có thẻ | Đúng: không thuộc CC-HN và CC-KV2 |

CE_LOCAL hits: 17 / 23 / 17 / 18 lượt mỗi lần chạy (có `GET :8104/api/business-minutes/{id}/signer-admin/options`). BLOCKED `[]`. Tôi không bấm Xác nhận Đổi người ký (popup đóng bằng Escape).
Phần **chưa kiểm**: cây, chốt tháng, BBĐC. Lý do: không có dữ liệu Chờ duyệt ở bước bên giao, và không có tài khoản QTK của Chi cục đi CC-DN.

### 2.3 Bug nghi vấn (không sửa)
[Inference] Mọi luật "chân đơn vị đi" trong `DocSignerAdminService` đều đi qua `originStepOpen`. Hàm này chỉ nhận bước **lấy người từ form** (`SignerReassignService.adminFormStep`). Khi bước đang mở đổi được theo vai (`editable`), `adminFormStep` trả `null` (lib-approval `SignerReassignService.java:217-235`). BBGN_k2 và BBDC_k2 là bước theo vai (PRESERV_TECH + orgField), không phải ô form như Người giao BKCH. Hệ quả: thêm BBDC/BBGN vào `DOC_TYPES` chưa có tác dụng ở Đổi người ký và Việc của tôi.
- `config-engine-service/.../service/approval/DocSignerAdminService.java:130-139` (`originStepOpen`) và `:145-147` (`isOriginStep`): chỉ được gọi khi đã có FormStep.
- `:314-330` (`requireChangeable`): `originStep == null`, nên rơi vào nhánh "QTK của nhánh". Kết quả: QTK đơn vị đến đổi được chân bên giao.
- `:78-85` (`administers`) và `:92-102` (`originChangeStep`): QTK Chi cục đi không nhận nút và không có thẻ ở Việc của tôi với BBGN/BBDC.
- `:205-214` (`scopeOf` → `branchPeople.forDoc(entity)`): ứng viên lấy theo Chi cục của nhánh (đơn vị đến), không theo `DELIVERER_WAREHOUSE_ID`. Vì vậy cả 57 ứng viên của 23348 đều ở CC-HN.
- [Inference] Unit test `DocSignerAdminServiceTest` có thể đã mock `adminFormStep` trả FormStep cho BBGN_k2. Nếu vậy, test qua được dù trên engine thật không đi đường đó. Tôi chưa đối chiếu test.

### 2.4 Ảnh hưởng của cờ VIS-1812 (DEV bật 23/12 09:29)
- Với BKCH 37125 / 37255 (BKCH có trong danh sách cờ), admin_dtnn (Chi cục đi CC-HN) vẫn mở được chi tiết (200) và vẫn có thẻ ở Việc của tôi. Như vậy cờ không chặn ngoại lệ QTK Chi cục đi trong ca này. [Inference] admin_dtnn còn có quyền Xem ở nút Cục (CUC-TEST, thuộc pendingSupervisors). Vì vậy kết quả "mở được" chưa tách được: do ngoại lệ Chi cục đi, hay do quyền Cục.
- Các user không liên quan (thuong_test, luong_chicuc2/3) không mở được BBGN 23348. Điều này khớp cả với cờ lẫn với luật phân quyền nhánh. Không có user QTK CC-DN thuần (không có quyền Cục) để kiểm riêng đường ngoại lệ.

## File
`a-reject-ro.cjs`, `b-tao-tuchoi.cjs`, `c-chandi-ro.cjs`, `d-doi-nguoi-ky-ui.cjs`, `e-ung-vien.cjs`, `log-a*.txt`, `log-b.txt`, `log-c.txt`, `log-d.txt`, `log-e.txt`, `out/*.png`, `tao-moi.tsv`

## Bổ sung 23/12 ~10:00 — sửa CHAN-DI và E2E lại (LEAD)

**Nguyên nhân:** `DocSignerAdminService.originStepOpen` chỉ nhận bước lấy người từ form (`adminFormStep`). Bước bên giao BBGN_k2 / BBDC_k2 giao người theo VAI ⇒ `adminFormStep` = null ⇒ luật chân đơn vị đi (Q16.1) bị bỏ qua.

**Sửa (BE, chưa commit):**
- `DocSignerAdminService`: khi không có bước form, tra task bpm đang mở thuộc `sourceSiteSteps` (`originRoleStepOpen`) ⇒ `requireChangeable` / `administers` / `originChangeStep` áp luật kho đi cho cả bước theo vai. Bước kho đi theo vai: danh sách ứng viên chỉ giữ người thuộc Chi cục kho đi; `change` tới người ngoài danh sách ⇒ 400 `businessMinutes.signerAdmin.originCandidate` (VI/EN).
- `DocSignerBranchScope.forBranchWarehouses`: "thuộc Chi cục" theo Phân quyền kho (CAN_VIEW tại Chi cục kho đi hoặc nút con), không theo ORG_UNIT_ID.
- Test: `DocSignerAdminServiceTest` 30/30 (thêm 3 ca theo vai), `DocSignerBranchScopeTest` 2/2.

**E2E lại (BE local khởi động lại 09:58, admin_dtnn = Quản trị kho CC-HN, đơn vị đến; chỉ đọc, BLOCKED []):** kịch bản `f-sau-sua.cjs`, log `log-f-sau-sua.txt`.

| Chứng từ | Trước sửa | Sau sửa |
|---|---|---|
| BBGN 23348 (BBGN_k2 Bên bàn giao, Chi cục đi CC-DN) | 200, 57 ứng viên toàn CC-HN | **400** "Chỉ Quản trị kho của Dự trữ Đà Nẵng mới có quyền thay đổi người ký tại bước Bên bàn giao" — **ĐẠT** |
| BKCH 37255 (BKCH_k0 Người giao, đường form) | 200, 304 | 200, 304 — không đổi |
| BKCH 37125 | (không có số trước) | 200, BKCH_k0, 0 ứng viên — đường form, không qua đoạn sửa |

**Còn lại (tách việc):** phía Quản trị kho Chi cục ĐI của bước theo vai: danh sách gốc của `lib-approval` (`SignerReassignService.adminContextFor` → `plan.editors()`) tính theo kho chứng từ (Chi cục nhận) ⇒ sau lọc theo Chi cục đi có thể rỗng, và `adminReassign` kiểm người nhận theo danh sách gốc. Cần sửa `lib-approval` để nguồn ứng viên bước `orgField=DELIVERER_WAREHOUSE_ID` lấy theo kho bên giao. Không có tài khoản test Quản trị kho CC-DN để E2E phía này.
