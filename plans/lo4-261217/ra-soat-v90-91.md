# T-432 — Rà code vòng 90–91 + D62 (17/12/2026)

Phạm vi: chỉ đọc code + SELECT DEV, không sửa. Nhánh code `thuongtd6/feat/update-qlnh`.
Nguồn: `plan and other/qlnh-16-12-2026/task-ton-dong-261216.md:83-85`.
Đường dẫn rút gọn: `CE` = `code/backend/config-engine-service/src/main/java/vn/gov/gdsr/speccore/configengine/service/impl`; `FE` = `code/fe-angular/projects/dtnn/src/app`; md = `docs/business/docs/nhap-hang`.

Ghi chú độ tin cậy: D59 tôi tự đọc lại các dòng code then chốt. D63, D62 do sub-agent rà; chỉ kết luận của D59 được tôi kiểm lại. D63/D62 là **[Unverified]** ở mức tệp:dòng chi tiết, cần dev nhận task đọc lại trước khi sửa. Oracle SIT timeout nên chỉ có số liệu DEV.

## 1. D59 — QĐ xử lý chênh lệch bị thay thế

| # | Điểm md | Code | Kết luận |
|---|---|---|---|
| 1 | Duyệt QĐ ⇒ ghi giảm theo từng dòng BB kiểm kê, mốc = lúc duyệt (quy-uoc:123; qlvb:243; the-kiem-ke:143) | `CE/StockStocktakeAdjustment.java:58-90` (`approvedAt = now()` :77, `shortageOf` theo dòng BB :81-85, bỏ qua nếu đã ghi :73); gọi từ `StockPostingServiceImpl.java:92-98` | **Khớp** |
| 2 | QĐ xử lý Đã duyệt **không hủy được** (quy-uoc:123; the-kho:39) | `DocHeaderServiceImpl.java:2144-2145` cho Hủy ở PENDING **và APPROVED**; `StockStocktakeAdjustment.java:61-72` còn nhánh CANCELLED ⇒ đảo bút toán. Không có guard riêng cho QĐ xử lý (`DocHeaderGuards.java:300-310` cũng không) | **Lệch** — vẫn còn luồng "Hủy QĐ thì đảo" |
| 3 | Bản thay thế Đã duyệt ⇒ đảo bút toán bản cũ rồi ghi lại, cùng mốc duyệt bản thay thế (md the-kiem-ke:99,123,143) | `CE/DocReplacementGuard.java:152-174`: bản cũ chỉ đổi sang EXPIRED (:167) hoặc giữ APPROVED (:162-165); không đảo. `sync` chỉ xử lý APPROVED/CANCELLED/REJECTED (:59-63) ⇒ EXPIRED bị bỏ qua. Bản mới duyệt vẫn ghi giảm riêng ⇒ **ghi giảm 2 lần** | **Lệch (chưa có)** — rủi ro sai tồn |
| 4 | Hủy riêng Phiếu nhập bù không đảo (BA vòng 47) | Bút toán `STOCKTAKE` gắn `docHeaderId` của QĐ (`StockStocktakeAdjustment.java:160`), hủy phiếu nhập thường (`DocHeaderServiceImpl.java:2187`) chỉ đảo movement của phiếu đó. Không có loại "Phiếu nhập bù" riêng | **Khớp** [Inference] — chưa có test khẳng định |
| 5 | Tồn / Thẻ kho / Thẻ KK cộng bút toán ghi giảm theo mốc duyệt | `inventory-service/.../repository/StockLedgerRepository.java:62,137,173` (`MOVEMENT_TYPE IN (IMPORT,EXPORT,STOCKTAKE)`, `APPROVED_AT < cutoff`, status APPROVED); `StockMovementLookupRepository.java:25-27,83-87` | **Khớp**. Lưu ý: `MOVEMENT_DAY` dùng `COALESCE(v.APPROVED_DATE, sm.APPROVED_AT)` (:25) — chưa kiểm có lệch mốc hiển thị |

### Task đề xuất (D59)

| Mã | Loại | Nội dung | Tệp sửa | Khó |
|---|---|---|---|---|
| D59-a | Bug BE | Chặn Hủy QĐ xử lý chênh lệch khi Đã duyệt (chỉ cho thay thế); giữ đảo khi Từ chối; message EN+VI; FE ẩn nút Hủy (`cancelLocked`) | `DocHeaderServiceImpl.java` (~:2158-2168), `DocHeaderGuards.java` (:119, :300), `messages*.properties`, test | Dễ–TB |
| D59-b | Update BE | Khi bản thay thế QĐ xử lý được duyệt: đảo movement STOCKTAKE APPROVED của bản cũ (`writer.cancel`) rồi ghi bản mới, cả hai cùng `approvedAt` của bản thay thế; tham số hoá `approvedAt` (:77); xử lý cả nhánh `keepsApproved`; không ghi lùi, kiểm tháng đã chốt | `StockStocktakeAdjustment.java`, `DocReplacementGuard.java` (:152-174), test | Khó (lô/giá, tháng chốt, chống ghi 2 lần) |
| D59-c | Test | Test hủy Phiếu nhập bù không chạm movement STOCKTAKE | `StockStocktakeAdjustmentTest` | Dễ |

## 2. D63 — Sửa vòng 90 T01–T07, vòng 91 T02–T03 [Unverified: do sub-agent rà]

| Điểm | md | Code | Kết luận |
|---|---|---|---|
| T01 ĐCNB gồm Vật tư: Số QĐ cấp thực hiện / Năm KH / Ngày ký QĐ theo gốc cây (1 Chi cục → QĐ ĐCNB Chi cục; giữa Chi cục → QĐ cấp Cục; không dùng QĐ giao NV) | tong-quan:569,575 | `FE/components/process-tree/store/import-tree-targets.ts:54-55`; `import-tree-branch-nodes.ts:34-36,292-314`; `CE/DocPlanYearResolver.java:98-112`. Dùng `openingNo`; Vật tư ĐCNB (`NHAP_VT_DCNB`) mở nhánh bằng QĐ giao NV ⇒ ra QĐ giao NV; chưa có logic "giữa Chi cục → QĐ cấp Cục"; năm chỉ theo QĐ cha | **Lệch** |
| T02 QĐ giao NV ĐCNB không còn là văn bản phụ | tong-quan:455,506; qlvb:31 | DEV `AP_DOMAIN IMPORT_BRANCH_*_KIND`: `NHAP_LTM_DCNB` còn supplement = QĐ giao NV (sai); `NHAP_VT_DCNB` đúng. Chú thích cũ `import-tree-branch-nodes.ts:288-291`. Thứ tự đầu nhánh khớp (`import-tree-branch-extras.ts:38,58`; `...nodes.ts:175-183`) | **Lệch** (dữ liệu + chú thích) |
| T03 QĐ ĐCNB Chi cục lấy Chi cục từ Đơn vị ban hành; dòng Đi chỉ Chi cục | qlvb:245 | `CE/DocDecisionTreeService.java:1636-1656` (`branchOfIssuer`); `DocBranchScope.java:121-139`. Vế "điểm kho bên giao = mọi điểm kho Chi cục dòng Đi" chưa tìm thấy | **Khớp** một phần |
| T04 KT3 / BBNDK / BBKTNK | tong-quan:176 | `category-service/.../workflows/NHAP_LTM_DCNB.bpmn:176,192,258,324`; `NHAP_VT_DCNB.bpmn:117,130,151-155` | **Khớp** (chưa kiểm nhánh Nhập CLKK) |
| T05 Tải file = Word; chỉ Dự thảo + Đã duyệt | qlvb:283 | `FE/features/document-dynamic/components/document-print-preview-dialog/...component.ts:165-204,320-322,586-615`; `pages/dynamic-document-workspace/...component.ts:14316-14320,14407-14424`: chiều nhập đặt `downloadAlways:true` ⇒ Tải file hiện cả Chờ duyệt/Từ chối/Đã hủy; `handleDownload` không ép `.docx` | **Lệch** |
| T06 "Người có quyền thao tác kho" = quyền thao tác Quản trị hệ thống, không phải Phân quyền kho | quy-uoc:197 | `library/lib-approval/.../RoleScopeDao.java:18,67,86,135`; `DocBranchUserScope.java:41-42`: mọi truy vấn dùng `WAREHOUSE_PERMISSION.CAN_VIEW=1`; không thấy nguồn "quyền thao tác" | **Chưa xác minh** (nghiêng Lệch; trùng D58) |
| T07 Vật tư ĐCNB luồng B (QĐ giao NV mở nhánh, chỉ KT3 sau Phiếu nhập kho) | tong-quan:67,318 | `NHAP_VT_DCNB.bpmn:117-155`; `FE/.../process-tree.util.ts:163-181` | **Khớp** |
| Popup *Xem văn bản* ở cây (qdnh:145; vòng 90 R02) | qd-nhap-hang.md:145 | Click node QĐ/công văn không mở popup riêng: `dynamic-document-workspace.component.ts:15979-16010` mở form view rồi dùng `DocumentPrintPreviewDialogComponent` chung (đúng điều quy-uoc:366 cấm). *ke-hoach* (`document-management-list.component.ts:327-328`, `-detail.component.ts:253-254`) còn nút In | **Lệch** |

### Task đề xuất (D63)

| Mã | Loại | Nội dung | Tệp sửa | Khó |
|---|---|---|---|---|
| D63-1 | Update (dữ liệu) | `NHAP_LTM_DCNB` (và `NHAP_LTM_DCGCC` nếu cần): QĐ giao NV thành văn bản mở nhánh, bỏ khỏi văn bản phụ; script + ROLLBACK, chạy DEV trước, [cần BA/lead xác nhận] | script SQL mới `config-engine-service/.../resources/db/` | TB |
| D63-2 | Update FE+BE | Số QĐ cấp thực hiện / Năm KH / Ngày ký QĐ của ĐCNB (cả Vật tư) theo gốc cây; dọn chú thích cũ | `FE/.../import-tree-targets.ts`, `import-tree-branch-nodes.ts`, `import-tree.types.ts`; `DocPlanYearResolver.java` | Cao |
| D63-3 | Bug FE | Tải file: ẩn khi Chờ duyệt/Từ chối/Đã hủy; Dự thảo + Đã duyệt tải `.docx` (Đã duyệt = bản QLVB) | `dynamic-document-workspace.component.ts:14316-14324,14407-14424`; `document-print-preview-dialog.component.ts:320-322,586-615` | TB |
| D63-4 | Bug FE | Popup *ke-hoach*: bỏ nút In, chỉ Tải file (PDF) · Đóng | `document-management-list.component.ts:327`, `-detail.component.ts:253`, `document-print-preview-dialog.component.ts` | Dễ |
| D63-5 | Update FE | Popup *Xem văn bản* riêng cho node QĐ/công văn ở cây (chỉ đọc; Tải file Word · In · Đóng) | `dynamic-document-workspace.component.ts` (`openTreeStep`) + dialog mới | Cao |
| D63-6 | Chờ BA | T06: chốt nguồn "quyền thao tác" (gộp với D58/Q88-SA); chưa viết task kỹ thuật | `RoleScopeDao.java`, `DocBranchUserScope.java` | Chưa ước lượng |

## 3. D62 — Jasper Nợ/Có của PNK [Unverified một phần]

| Điểm | Bằng chứng | Kết luận |
|---|---|---|
| Repo backend không có `.jrxml` (Glob rỗng); mẫu Jasper nằm trên kho lưu trữ qua `REPORT_CONFIG.TEMPLATE_OBJECT_KEY` | Glob `**/*.jrxml` | — |
| `REPORT_CONFIG` DEV: 5 báo cáo liên quan "nhập kho" (`CLGNK`, `CLVTTBNK`, `CLMNK`, `CLGNK_V1`, `CLTNK`) đều là báo cáo chất lượng/số lượng, không phải PNK | SELECT DEV | Không thấy báo cáo Jasper nào của PNK |
| PNK (`DOC_TYPE_ID` 401) in bằng DOCX, không phải Jasper; `DEBIT_ACCOUNT`/`CREDIT_ACCOUNT` ở `DOC_TYPE_FIELD` và `DOC_TEMPLATE_FIELD` đều `STATUS=0`; PXK (330), PHH (555) còn `STATUS=1` | SELECT DEV; `config-engine-service/.../db/update-nhap-hang-261216-d12-pnk-bo-no-co.sql`; `Pnk261216C20aRenderTest.java:264,282` | **Khớp** |
| Nội dung 5 `.jrxml` ở trên và `pnk-261216.docx` có chữ Nợ/Có không | Không truy cập được kho lưu trữ | **Chưa kiểm chứng** |

Task đề xuất: D62-a (Verify, Thấp) — mở/xem trước 5 tệp `.jrxml` (cần quyền MinIO hoặc màn Báo cáo DEV) và in thử PNK trên DEV để xác nhận không còn "Nợ"/"Có"; chỉ khi thấy thì tách task sửa mẫu. Không cần sửa code.

## 4. Tóm tắt

- Lệch: D59 (2 điểm: #2, #3); D63 (T01, T02, T05, popup Xem văn bản; T06 chờ BA); D62 chưa thấy lệch, còn phần chưa kiểm chứng.
- Ưu tiên: D59-b là rủi ro sai tồn (ghi giảm 2 lần), nên làm trước D59-a.
