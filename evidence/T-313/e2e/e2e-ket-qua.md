# T-313 — Kết quả E2E D39 / D40, màn Quản lý văn bản (15/12/2026 15:38–15:45)

## Môi trường

- BE: `code/backend`, nhánh `thuongtd6/feat/update-qlnh`, HEAD `6c51d02bb` (có `2cc81307c` [D39]). Lệnh `gradlew.bat :config-engine-service:bootRun --no-daemon`, cổng **8104**, profile mặc định (giống T-287), DB DEV `dtnn_business`. Log: `be-boot.log`.
- FE: `code/fe-angular`, nhánh `thuongtd6/feat/update-qlnh`, HEAD `3a40ade5` (có `792d652e` [D40]). Cây làm việc có 1 tệp spec chưa commit của việc khác (`dynamic-document-workspace.component.spec.ts`), không liên quan đến QLVB. Lệnh `npx ng serve dtnn --port 4400 --proxy-config evidence/T-313/e2e/proxy.e2e.json` (chép từ T-287). Log: `ng-serve.log`.
- Tài khoản: `DTNN_ADMIN_USER` / `DTNN_ADMIN_PASSWORD` (SSO Keycloak thật). Script đọc giá trị từ `phong/bi-mat.env` vào bộ nhớ; không in, không ghi ra đâu. Không cần tới tài khoản `DEV_ACC_LUONG_KTBQ_KV2_*` vì với admin QLVB đã có dữ liệu.
- Script: `e2e-d39-d40.playwright.cjs` (Chrome hệ thống, `PW_CHANNEL=chrome`; playwright lấy từ `evidence/T-287/node_modules`). Log: `e2e-run.log`, `e2e-run-frozen.log`, `e2e-run-recon.log`. Kết quả máy đọc được: `e2e-result.json`, `e2e-frozen.json`, `api-run.json`.
- Đã tắt ng serve và BE do tôi khởi động sau khi chạy xong (taskkill theo cây tiến trình 13864 và 3528; cổng 4400/8104 đã trống). Không chạm vào tiến trình Karma của tác tử khác.

## Bảng kết quả

| Bước | Thao tác | Kết quả (số dòng) | Ảnh | Đánh giá |
|---|---|---|---|---|
| 1a | Mở `/document-management`, chưa lọc | `POST /config-engine/api/document-management/search` body `{"filter":{},"pagination":{"page":1,"size":10}}` → `totalElements` **5755**; paginator "Tất cả danh sách: 5755"; trang 1 có 10 dòng | `anh/b1a-truoc-loc.png` | ĐẠT |
| 1b | Lọc nâng cao → Loại văn bản = "Quyết định giao chỉ tiêu kế hoạch nhập hàng" → Tìm kiếm | body `filter.loaiVanBan="Quyết định giao chỉ tiêu kế hoạch nhập hàng"`, `trangThaiThucHien=null` → `totalElements` **166**; paginator "Tất cả danh sách: 166" | `anh/b1b-loc-loai-van-ban.png` | ĐẠT (bằng đúng số đếm DB khi áp cùng luật phân quyền, xem SQL ②) |
| 1c | Thêm Trạng thái thực hiện = "Chưa thực hiện" → Tìm kiếm | body `loaiVanBan=…` + `trangThaiThucHien="ChuaThucHien"` → `totalElements` **61**; paginator "Tất cả danh sách: 61" | `anh/b1c-loc-them-trang-thai-thuc-hien.png` | ĐẠT (có giới hạn kiểm, xem ghi chú 1c) |
| 2 | Bấm "Đặt lại" | Gọi lại search với `{"filter":{}}` → `totalElements` **5755** (bằng 1a); ô Loại văn bản và Trạng thái thực hiện đều hiện "Tất cả", `p-select` không còn lớp `p-inputwrapper-filled` | `anh/b2-dat-lai.png` | ĐẠT |
| 3 | Lọc Loại văn bản = giao chỉ tiêu; tìm dòng nguồn ke-hoach | Trang 1 có 1 dòng mang icon `pi-download` (dòng `TEST-NHKH-LT-01/QĐ-CDTNN`, Lương thực, Đã duyệt). Ô Thao tác gồm 2 nút: `pi-eye` aria "Xem" + `pi-download` aria "Tải file" (hiện trực tiếp, không nằm trong ⋮). Bấm "Tải file" → Playwright bắt được sự kiện download: **`TEST-NHKH-LT-01_QĐ-CDTNN.pdf`, 57.770 byte, header `%PDF-`**, đã lưu ở `download/` | `anh/b3-dong-ke-hoach-icon-tai-file.png` (dòng viền đỏ), `anh/b3-sau-tai-file.png` | ĐẠT |
| 4 | Kiểm DOM cột "Thao tác", cuộn ngang bảng | th/td "Thao tác" (cột thứ 18/19): class `cdtnn-frozen-right … p-datatable-frozen-column`, `position: sticky`, `right: 52px` (cột cuối 52px là cột bật/tắt cột, cũng sticky `right: 0`, `alignfrozen="right"`). Bảng `scrollWidth` 3162 / `clientWidth` 1028. Khi `scrollLeft` = 0 → 1067 → 2134, mép phải ô Thao tác giữ nguyên 1332→1332→1331 px (mép phải khung bảng 1384 px) | `anh/b4a-thao-tac-truoc-cuon.png`, `anh/b4b-thao-tac-cuon-giua.png`, `anh/b4c-thao-tac-cuon-het.png` | ĐẠT |

Cấu hình cột ở `fe-angular/projects/dtnn/src/app/features/document-management/pages/document-management-list/document-management-list.const.ts:98-106` (`isFrozen: true`, `alignFrozen: 'right'`).

## Đối chiếu DB DEV (mcp oracle, `dtnn_business`, chỉ đọc)

Cách BE lọc (`DocumentManagementServiceImpl.java:247-265`, `DocumentManagementSpecification.java:92-95,133-138`): `DOC_HEADER` còn hiệu lực (`STATUS` null hoặc khác 0), thuộc phạm vi QLVB (`DOC_TYPE_CODE` thuộc `QDNH`/`QDXH` + VALUE của AP_DOMAIN `VB_PHAN_LOAI_NHAP/XUAT` → thêm `TTNH`, HOẶC `EXT_SOURCE_REF LIKE 'KE_HOACH%'`), và tồn tại `DOC_ATTR` có `FIELD_KEY='DECISION_KIND'`, `VALUE` = giá trị đã chọn. Mọi câu SELECT còn bị `DATA_PERMISSION_RULE` id 107 `NH_READ_DOC_HEADER` chèn thêm điều kiện; search chạy với cờ `ownUnit=1` (`DocumentManagementServiceImpl.java:90-97`).

① Chưa áp phân quyền:

```sql
SELECT COUNT(*) AS n_all,
       SUM(CASE WHEN h.APPROVAL_STATUS IN ('DuThao','ChoDuyet','TuChoi','DaHuy') THEN 1 ELSE 0 END) AS n_chua_ban_hanh,
       SUM(CASE WHEN h.EXT_SOURCE_REF LIKE 'KE\_HOACH%' ESCAPE '\' THEN 1 ELSE 0 END) AS n_nguon_ke_hoach
FROM DOC_HEADER h
WHERE (h.STATUS IS NULL OR h.STATUS <> 0)
  AND (h.DOC_TYPE_CODE IN ('QDNH','QDXH','TTNH') OR h.EXT_SOURCE_REF LIKE 'KE\_HOACH%' ESCAPE '\')
  AND EXISTS (SELECT 1 FROM DOC_ATTR a WHERE a.DOC_HEADER_ID = h.DOC_HEADER_ID AND a.FIELD_KEY = 'DECISION_KIND'
              AND a.VALUE = N'Quyết định giao chỉ tiêu kế hoạch nhập hàng')
```
→ `n_all` = **172**, `n_chua_ban_hanh` = 50, `n_nguon_ke_hoach` = 3. Cả 172 dòng đều là `IMPORT`/`QDNH` (122 DaDuyet, 50 DuThao).

② Áp thêm luật 107 (`ownUnit=1` ⇒ REL_TYPE `DOWN` + `UP_OWN`) cho tài khoản đăng nhập (bind `:u` = giá trị `DTNN_ADMIN_USER`):

```sql
WITH s AS (SELECT KEYCLOAK_ID sub, USERNAME un FROM SYNC_USER WHERE USERNAME = :u AND ROWNUM = 1)
SELECT COUNT(*) AS n_ui_expected,
       SUM(CASE WHEN h.APPROVAL_STATUS IN ('DuThao','ChoDuyet','TuChoi','DaHuy') THEN 1 ELSE 0 END) AS n_chua_ban_hanh
FROM DOC_HEADER h, s
WHERE (h.STATUS IS NULL OR h.STATUS <> 0)
  AND (h.DOC_TYPE_CODE IN ('QDNH','QDXH','TTNH') OR h.EXT_SOURCE_REF LIKE 'KE\_HOACH%' ESCAPE '\')
  AND EXISTS (SELECT 1 FROM DOC_ATTR a WHERE a.DOC_HEADER_ID = h.DOC_HEADER_ID AND a.FIELD_KEY = 'DECISION_KIND'
              AND a.VALUE = N'Quyết định giao chỉ tiêu kế hoạch nhập hàng')
  AND ( h.DIRECTION IS NULL OR h.DIRECTION <> 'IMPORT' OR h.DOC_TYPE_CODE IS NULL
        OR h.DOC_TYPE_CODE NOT IN (/* 35 mã của luật 107: 'QDNH','LNK','BKCH',… */)
        OR h.DOC_HEADER_ID IN (SELECT DPM.DOC_HEADER_ID FROM DOC_HEADER_WAREHOUSE DPM
              JOIN WAREHOUSE_REL R ON R.RELATED_ID = DPM.WAREHOUSE_ID
              JOIN WAREHOUSE_PERMISSION DPP ON DPP.WAREHOUSE_ID = R.WAREHOUSE_ID
              WHERE DPP.USER_ID = s.sub AND DPP.STATUS = 1 AND DPP.CAN_VIEW = 1 AND R.REL_TYPE IN ('DOWN','UP_OWN'))
        OR h.CREATED_BY = s.un )
```
→ `n_ui_expected` = **166** (= `totalElements` ở bước 1b), `n_chua_ban_hanh` = 49.

Giải thích chênh lệch 172 → 166: có 6 văn bản nhập không có kho nào (qua `DOC_HEADER_WAREHOUSE`) nằm trong cây kho mà tài khoản được phân quyền, và cũng không do tài khoản này tạo ⇒ luật 107 ẩn đi. Đây là phân quyền dữ liệu, không phải lỗi của bộ lọc.

Ghi chú:
- 1c (Trạng thái thực hiện): 61 = 49 văn bản chưa ban hành (theo luật thì luôn là "Chưa thực hiện", `DocumentManagementServiceImpl.java:282-283`) + 12 văn bản Đã duyệt mà trạng thái tính từ cây tiến trình là "Chưa thực hiện". Phần 12 dòng này **chưa đối chiếu được bằng SQL**, vì trạng thái được tính ở service (`DocExecutionStatusService`), không lưu cột. Con số 49 đã có SQL ② xác nhận.
- Tổng không lọc: UI 5755; DB ① không lọc loại = 5860; ② không lọc loại = 5824. 69 dòng còn chênh giữa ② và UI [Inference] nhiều khả năng đến từ phạm vi đơn vị của chiều Xuất (`DocumentManagementAccess#visibleSpecification` → `exportUnitScope`). Tôi chưa dựng lại phần này bằng SQL. Không ảnh hưởng tới bước 1b, vì loại văn bản đã chọn chỉ có văn bản nhập.

## Quan sát ngoài phạm vi (không đánh giá)

- Trong 166 dòng "Quyết định giao chỉ tiêu kế hoạch nhập hàng", DB chỉ có 3 dòng mang dấu nguồn `KE_HOACH` (①). Các dòng còn lại cùng loại (ví dụ dòng 2–4 trong `b3-…png`) hiện "Xem" + ⋮ chứ không có "Tải file", tức là đúng với luật `isPlanSourced` (`document-management.util.ts:63-64`, FE dựa vào `source === 'ke-hoach'`).
- Paginator nằm ngoài khung ảnh của 1a/1b/1c (viewport 1440×900). Số dòng lấy từ chữ của paginator trong DOM và từ `totalElements` của response; ảnh `b4b-thao-tac-cuon-giua.png` có chụp paginator.
