# T-373 — PM-2543 B2a: rà tĩnh đường LƯU "Ghi chú dòng hàng" (GOODS.LINE_NOTE) của LNK

Ngày 16/12/2026. Chỉ đọc mã + 4 SELECT đọc cấu hình trên DEV (không gọi API ghi, không sửa code/DB). Nhánh `thuongtd6/feat/update-qlnh` (FE `109d0bd2`, BE `66efd7557`).
Nhãn: **[Đã đọc]** = tôi tự đọc tệp:dòng; **[Sub-agent]** = sub-agent đọc, tôi chưa tự kiểm lại; **[Inference]** = suy luận; **[Unverified]** = chưa kiểm chứng.

## 1. Kết luận ngắn
- **Nghi phạm số 1 (khả năng cao): chính cấu hình cột Ghi chú.** DEV `DOC_TYPE_FIELD` 32262 (LNK/GOODS/LINE_NOTE, widget INPUT): `DEPENDS_ON = 'CONTRACT_NO,GOODS_ID'`, `CLEAR_ON_PARENT_CHANGE = 1`. Vì thế **FE tự xoá ô Ghi chú** khi người dùng đổi **Hàng hoá** (cùng dòng) hoặc đổi **Số hợp đồng** (đầu form, xoá cả cột mọi dòng). Ô bị đặt `''`, `buildSaveData` gửi `LINE_NOTE:''`, BE ghi đúng như vậy ⇒ dòng `DOC_GRID_ATTR` có `LINE_NOTE` với VALUE rỗng (Oracle coi `''` là NULL). Khớp triệu chứng SIT 31273.
- T-346 không tái hiện được vì ca E2E đó chỉ **sửa Ghi chú trên chứng từ đã có hàng rồi Lưu**; chưa ca nào "nhập Ghi chú rồi đổi Hàng hoá / Số hợp đồng".
- BE **không** tự làm rỗng giá trị LINE_NOTE với cấu hình LNK của DEV (xem mục 4). BE ghi trung thực cái FE gửi.
- Bấm Lưu khi ô còn focus **không** mất giá trị: model được ghi ở từng phím gõ.
- [Unverified] Cấu hình SIT: anh đã đối chiếu 32262 / 12 cột / DOC_FIELD_KEY 1142 giống DEV. Cột `DEPENDS_ON`/`CLEAR_ON_PARENT_CHANGE` có nằm trong phần đã so hay không thì tôi chưa biết ⇒ nên chạy 1 SELECT trên SIT (mục 6).

## 2. Bảng ca nghi ngờ (FE)
| # | Ca | Tệp:dòng | Cơ chế | Khả năng | Cách tái hiện UI |
|---|---|---|---|---|---|
| C1 | Nhập Ghi chú rồi **đổi / chọn Hàng hoá** của dòng đó | FE `dynamic-document-workspace.component.ts:11853` (gán ô) → `:11875 cascadeRow` → `:9353` (con = cột có `DEPENDS_ON` chứa `GOODS_ID`) → `:9365-9372 resetRowCol`: `clearOnParentChange=1 ≠ 0` và ô không rỗng ⇒ `row['LINE_NOTE']=''` **[Đã đọc]** | Xoá ô con theo dòng; không có chế độ "giữ ô nhập tay" vì chỉ mức 3 (`CLEAR_ON_PARENT_IF_DEFAULT`) mới có `keepsManualSourceDefault` (`:9381`) | **Cao** | Tạo LNK → thêm dòng → gõ Ghi chú → mở combobox Hàng hoá, chọn (hoặc đổi) mặt hàng → ô Ghi chú trống → Lưu → payload `GOODS[0].LINE_NOTE=""`. Cũng gặp khi người dùng gõ Ghi chú **trước** khi chọn hàng |
| C2 | Nhập Ghi chú rồi **đổi Số hợp đồng** (`CONTRACT_NO`, ô SELECT đầu form) | `:8048 reloadDependents` → `:8075 onHeaderChangedForGrids` → `:8978-8990` (cột có `DEPENDS_ON` chứa `CONTRACT_NO`, không phải cột cùng dòng) → `:9030-9033 refreshHeaderDependentCol` → `:9335-9344 clearColInAllRows`: **xoá LINE_NOTE của MỌI dòng** **[Đã đọc]** | Chỉ khi `clear=true` (người dùng đổi ô; hệ thống ghi thì `false`, `:8263`) | **Cao** | Tạo/Sửa Dự thảo LNK có ≥1 dòng đã gõ Ghi chú → đổi Số hợp đồng sang HĐ khác (hoặc xoá chọn) → cột Ghi chú trống mọi dòng → Lưu |
| C3 | Chuỗi: đổi **Quyết định** (`DECISION_NO`) làm rỗng `CONTRACT_NO` (DEV: `CONTRACT_NO.DEPENDS_ON=DECISION_NO`, `CLEAR=1`; `WAREHOUSE_ID` cũng phụ thuộc `DECISION_NO`) rồi kéo theo C2 | cấu hình DEV (SELECT) + `:8061-8063 clearDependentValue` | [Inference] chưa đọc việc ghi `CONTRACT_NO=''` bằng code có phát lượt `clear=true` hay `false` cho C2 hay không | Trung bình | Tạo LNK, gõ Ghi chú, đổi Quyết định (sau khi đã chọn HĐ) → xem Ghi chú còn không. Nên chạy UI để chốt |
| C4 | Hệ thống tự điền lại `GOODS_ID` khi nạp danh sách (autoFill) rồi `cascadeRow` | `:8892-8893 autoFillCol` (`r[col]=pick.value; cascadeRow(...)`), nhưng `:8886-8887` bỏ qua nếu giá trị đang có còn hợp lệ; `autoFillCol` chủ yếu cho cột LABEL **[Đã đọc phần dòng, phần "cột SELECT" là suy luận]** | Chỉ khi giá trị Hàng hoá hết hợp lệ trong danh sách mới | Thấp | Mở Sửa Dự thảo, đổi Kho / Hình thức làm danh sách Hàng hoá đổi, nhập Ghi chú, Lưu |
| C5 | `buildSaveData` ép `''` cho cột ẩn theo `VISIBLE_WHEN` | `:16729-16748` **[Đã đọc]** | `LINE_NOTE.VISIBLE_WHEN` = NULL (DEV) ⇒ luôn hiện ⇒ không áp dụng | **Loại** (với cấu hình DEV) | — |
| C6 | Bấm Lưu khi ô còn focus / chưa blur | `:11853` ghi vào `rowData` ở **từng** `(input)`; blur `onGridCellBlur :9893-9904` không commit gì; `buildMinutes :16102-16150` gọi `buildSaveData` đồng bộ lúc click **[Đã đọc phần onCellChange; blur/buildMinutes [Sub-agent]]** | Model luôn mới | **Loại** | — |
| C7 | Lưu và gửi trình: payload khác / reload rows từ server đè | `saveAndSubmitBuilt :14552`, `saveAfterSubmitPopups :14611` dùng lại `minutes` đã chụp; sau response `runAction :16480 onSelectDocType(...,true)` nạp lại từ `/render` **[Sub-agent]** | Reload chỉ chạy SAU khi BE đã lưu; không đè giá trị đang gõ. Nó chỉ làm màn hình hiện đúng giá trị BE đã lưu | **Loại** (không tạo ra rỗng) | — |
| C8 | Lọc dòng trống làm lệch dòng | `:16751-16753`: dòng bị bỏ khi mọi ô `''`; dòng có Ghi chú vẫn giữ **[Đã đọc]**. ACTION_POLICY `blankRowKeys` không khai cho LNK trên DEV (SELECT) | Không làm rỗng LINE_NOTE | Thấp | — |
| C9 | Sau khi Lưu, `gridRows.set(buildGridRows(...))` từ response | `:5360` **[Sub-agent]** | Hiển thị đúng thứ BE lưu; nếu C1/C2 đã xoá thì người dùng chỉ thấy trống sau Lưu | — | — |

## 3. Giá trị được ghi vào model khi nào (câu hỏi 1)
- Ô INPUT trong lưới: `[value]` một chiều, `(input)` → `onCellChange` (`html:1054-1065`, `ts:11834-11886`), gán ngay `rowData[fieldKey] = cellValue` (`ts:11853`), không debounce, không chờ blur/Enter/Tab. **Bấm Lưu lúc ô đang edit vẫn lấy được giá trị mới nhất.** [Đã đọc ts:11853 / Sub-agent html]
- `buildSaveData` (`ts:16717-16762`) lấy `this.gridRows()[gridKey]` rồi `Object.entries(live)`; `toAttrValue` (`:16775`) biến `null/undefined` thành `''`, chuỗi giữ nguyên, không trim. Dòng mới được khởi tạo `''` cho mọi cột (`:10682-10685` [Sub-agent]) ⇒ nếu người dùng chưa gõ gì (hoặc Ghi chú đã bị xoá bởi C1/C2) thì **khoá `LINE_NOTE` vẫn có trong payload với `''`** ⇒ BE tạo dòng DOC_GRID_ATTR VALUE rỗng. Đây đúng là hình dạng dữ liệu SIT 31273.

## 4. BE (câu hỏi 3)
| Mục | Kết luận |
|---|---|
| `DocGridAttrServiceImpl.saveRows :107-140` **[Đã đọc]** | Duyệt mọi entry của row, ô mới insert dù value `''`/null; ô đã có ghi đè khi khác (`StoredValues.same` coi `''`=null). Không lọc ô rỗng, không trim. ROW_NO = vị trí trong list (`rowNo++`) |
| Khoá vắng trong row | Ô cũ vào `leftover` ⇒ **xoá** (không ghi rỗng). Không giải thích "dòng tồn tại VALUE rỗng" |
| ROW_NO lệch | Xoá/thêm/đổi thứ tự dòng làm ghi chú cũ bị ghi đè theo vị trí mới; không sinh rỗng nếu FE gửi đủ khoá. Thấp |
| `DocFormRenderService.toGridDto :846-881`, `DocAutoFieldVerifier.refreshContractLabels :196` | Chỉ đọc / chỉ ô LABEL trên bản sao; **không ghi** [Sub-agent] |
| `regenerateSourceGrids` (`DocHeaderGuards:156`, `DocSourceGridRegenerator:77-80,195-201`) | Chỉ khi Dự thảo + ACTION_POLICY `reloadSourceOnDraft` + lưới `SOURCE_KIND='SQL'`. DEV: LNK/GOODS `SOURCE_KIND=MANUAL` (SELECT), ACTION_POLICY LNK không có `reloadSourceOnDraft` ⇒ **không áp** [Đã kiểm cấu hình, code Sub-agent] |
| `applyRowFormulas` (`DocAggregateDefaults:119-134`) | Chỉ cột có `DEFAULT_EXPR` công thức; LINE_NOTE `DEFAULT_EXPR` NULL ⇒ không áp |
| `MERGE_ROWS`, `blankRowKeys`, `saveVisibleOnly`, `ACCESS_SCOPE` lên GOODS | LNK DEV không khai MERGE_ROWS/blankRowKeys/saveVisibleOnly; 2 luật ACCESS_SCOPE chỉ có `readSource/writeSource` (kho), không làm rỗng giá trị |
| `DocCloneFieldCleaner:27-53` | Ghi `''` nếu `CLEAR_ON_CLONE=1`; LINE_NOTE `CLEAR_ON_CLONE=0` ⇒ không áp |
| `DocFieldPolicyService` (clearHiddenOnSave…) | Chỉ tác động `attrs` đầu form, không `gridAttrs` [Sub-agent] |
| Luồng submit BE | Chỉ `reloadSourceGridsOfDraft (:1396-1409)` ghi lưới, và chỉ cho lưới SQL ⇒ không áp GOODS MANUAL [Sub-agent] |
⇒ BE không phải nguồn của `''`. Nếu SIT cấu hình khác DEV ở các mục trên (SQL source / reloadSourceOnDraft / MERGE_ROWS / blankRowKeys / CLEAR_ON_CLONE / DEFAULT_EXPR) thì BE mới thành nghi phạm — [Unverified].

## 5. Khác biệt nhánh vs bản deploy (câu hỏi 4)
- [Unverified] Tôi không biết commit đang deploy trên DEV/SIT; không truy cập được.
- Cơ chế C1/C2 **không mới**: `resetRowCol`/`cascadeRow` vào FE từ `6250e796` (02/10/2026); `clearColInAllRows` mở rộng `307d7b30` (01/11), `4d2276e0` (16/11), `122fb013` (30/11), `d97e6164` (04/12). Không có commit nào gần đây nhắc LINE_NOTE ở FE document-dynamic. ⇒ Bản SIT nhiều khả năng cùng hành vi với nhánh local. [Inference]
- BE: `DocGridAttrServiceImpl` chỉ có 1 commit (29/11, đổi package); không đụng lưới/LINE_NOTE từ 01/12 (git log đã chạy). Commit liên quan LNK gần đây: `baa0d02b9` (chỉ thêm test T-346), `4115768cd`, `da1b73145` — không đụng LINE_NOTE.
- Cấu hình: `DOC_TYPE_FIELD` 32262 trên DEV sửa lần cuối `admin_dtnn` 15/11/2026 21:15 (cột `DEPENDS_ON=CONTRACT_NO,GOODS_ID`, `CLEAR=1`). Không có script SQL trong repo set hai giá trị này cho LINE_NOTE của LNK (grep `LINE_NOTE` chỉ ra BBGN trong `update-cau-hinh-qlnh-261207.sql:92`) ⇒ cấu hình do admin sửa tay trên DEV, chưa có trong seed.

## 6. Đề xuất ca ưu tiên cho bước 2 (Playwright DEV + FE local, bảng AC-2)
Tối thiểu 4 ca × 2 môi trường (web DEV, FE local :4400), ghi payload `GOODS[i].LINE_NOTE` (Network PUT `/update` hoặc POST create/save-and-submit) + `SELECT ROW_NO,FIELD_KEY,VALUE FROM DOC_GRID_ATTR WHERE DOC_HEADER_ID=? AND GRID_KEY='GOODS'` sau Lưu:
1. **E1 baseline**: chọn Hàng hoá → gõ Ghi chú → Lưu → Xem. (kỳ vọng có giá trị, như T-346)
2. **E2 (C1)**: gõ Ghi chú → đổi Hàng hoá của dòng đó → Lưu. (nghi: `LINE_NOTE=''`)
3. **E3 (C2)**: có Ghi chú ở 2 dòng → đổi Số hợp đồng → Lưu. (nghi: cả cột `''`)
4. **E4 (C3)**: đổi Quyết định sau khi đã có Ghi chú → Lưu.
5. (nếu còn thời gian) **E5**: Sửa Dự thảo đã có Ghi chú, đổi Kho/Hình thức rồi Lưu; **E6**: gõ Ghi chú, KHÔNG blur, bấm Lưu (xác nhận C6); **E7**: Lưu và gửi trình sau E2.

SELECT cần chạy trên SIT để chốt cấu hình (chỉ đọc):
```sql
SELECT f.FIELD_KEY, f.WIDGET, f.VISIBLE_WHEN, f.READONLY_WHEN, f.DEFAULT_EXPR, f.DEPENDS_ON, f.CLEAR_ON_PARENT_CHANGE, f.CLEAR_ON_CLONE
  FROM DOC_TYPE_FIELD f WHERE f.DOC_TYPE_FIELD_ID = 32262;
SELECT g.SOURCE_KIND, g.SOURCE_REF FROM DOC_TYPE_GRID g JOIN DOC_TYPE t ON t.DOC_TYPE_ID = g.DOC_TYPE_ID
 WHERE t.DOC_TYPE_CODE='LNK' AND g.GRID_KEY='GOODS';
SELECT r.RULE_KIND, r.RULE_PARAM FROM DOC_FIELD_RULE r JOIN DOC_TYPE_FIELD f ON f.DOC_TYPE_FIELD_ID=r.DOC_TYPE_FIELD_ID
 JOIN DOC_TYPE t ON t.DOC_TYPE_ID=f.DOC_TYPE_ID WHERE t.DOC_TYPE_CODE='LNK' AND r.STATUS=1
   AND r.RULE_KIND IN ('ACTION_POLICY','MERGE_ROWS');
SELECT UPDATED_AT, UPDATED_BY FROM DOC_GRID_ATTR WHERE DOC_HEADER_ID=31273 AND GRID_KEY='GOODS' AND FIELD_KEY='LINE_NOTE';  -- có UPDATED_* ⇒ ô từng có giá trị rồi bị ghi đè rỗng ở lần Lưu sau; chỉ có CREATED_* ⇒ tạo mới đã rỗng
```
Dòng cuối giúp phân biệt "đã gõ rồi bị xoá" với "chưa từng gõ": `UPDATED_AT` khác NULL ⇒ ô từng được lưu một giá trị khác rồi bị ghi thành rỗng (khớp C1/C2).

## 7. Hướng sửa (chưa làm, ngoài phạm vi T-373 bước rà) [Inference — cần E2E xác nhận]
- Cấu hình (không đổi code): `DOC_TYPE_FIELD` 32262 đặt `CLEAR_ON_PARENT_CHANGE=0` (hoặc bỏ `DEPENDS_ON`) vì LINE_NOTE là ô nhập tay không có nguồn SQL (`SOURCE_KIND` NULL) nên không cần phụ thuộc; kèm script SQL + ROLLBACK + đồng bộ DEV/SIT. Cần xem ý nghĩa `DEPENDS_ON` còn dùng cho việc gì khác (ví dụ kiểm ô cha khi nhập) trước khi bỏ.
- Hoặc FE: cột không có nguồn (`sourceKind` rỗng, widget INPUT/TEXTAREA) không bị `resetRowCol`/`clearColInAllRows` xoá. Có rủi ro ảnh hưởng loại chứng từ khác đang dựa vào hành vi xoá hiện tại — cần rà `DOC_TYPE_FIELD` INPUT có `DEPENDS_ON`+`CLEAR_ON_PARENT_CHANGE≠0` ở mọi loại trước khi chọn hướng này.

## 8. Việc chưa làm / giới hạn
- Chưa chạy UI nên mọi "khả năng" là từ đọc mã. C1/C2 đã đọc đủ dòng nhưng chưa quan sát thực tế; C3/C4 là suy luận.
- Chưa đọc thư viện bảng lõi `cdtnn-table` (không có trong repo) — [Unverified] nó không sao chép/ghi đè dòng khi render.
- Cấu hình SIT: chưa truy cập (mạng SIT không tới được; xem T-346). Đối chiếu SIT dựa trên lời anh ở tin giao việc.
- Mục AC-2 (bảng thao tác × 2 môi trường) và AC-3 (sửa + test) là bước sau, chưa làm trong lượt này.
