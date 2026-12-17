# T-173 · Mẫu in BBGN-261210 — báo cáo (10/12/2026)

Phạm vi: sửa mẫu BBGN theo docs `bien-ban-giao-nhan.md` (:3, :123, :146, :174, :176; TQ:256):
(a) 3 cặp khối Bên bàn giao / Địa chỉ giao hàng / Phần công việc… xét cả `NHAP_DCGCC`;
(b) bảng hàng "Tên hàng hóa" + "Số bao" in cho MỌI luồng Lương thực · Muối.
Việc con: T-176 (docx + render thử, THUONGTD7) · T-178 (SQL + tra DEV + API upload). LEAD tự kiểm lại các điểm dưới.

**CHƯA upload, CHƯA chạy SQL trên DEV.** Không có mật khẩu/khoá trong báo cáo.

## AC-1 · Tệp mẫu

| Tệp | SHA-256 | Ghi chú |
|---|---|---|
| `code/backend/category-service/src/main/resources/doc-templates/BBGN-261209b.docx` | `61B242954E9280E700DA3D5AFEEACA278C3EB2258B2DAD225850FF834105B7D5` | git status: không đổi (commit `7ff800d`) |
| `code/backend/category-service/src/main/resources/doc-templates/BBGN-261210.docx` | `17B3B2754E225DA2A40B5EA27F78E7126A1F505506A9FB32DEAF1D24989E1604` | mới, chưa commit |

Trong zip chỉ `word/document.xml` khác (49425 → 49419 byte); 16 entry còn lại cùng kích thước.
Diff `document.xml` (tách mọi chuỗi `if:`; bỏ các chuỗi `if:` đi thì phần còn lại GIỐNG HỆT):

```diff
 #1  - if:METHOD='NHAP_DCNB'            + if:METHOD IN ('NHAP_DCNB','NHAP_DCGCC')
 #1' - if:NOT (METHOD='NHAP_DCNB')      + if:NOT (METHOD IN ('NHAP_DCNB','NHAP_DCGCC'))
 #2  - if:METHOD='NHAP_DCNB'            + if:METHOD IN ('NHAP_DCNB','NHAP_DCGCC')
 #2' - if:NOT (METHOD='NHAP_DCNB')      + if:NOT (METHOD IN ('NHAP_DCNB','NHAP_DCGCC'))
 #4' - if:NOT (GOODS_CATEGORY_CODE IN (&#39;LT&#39;,&#39;MUOI&#39;) AND METHOD IN (&#39;NHAP_DCNB&#39;,&#39;NHAP_DCGCC&#39;))
     + if:NOT (GOODS_CATEGORY_CODE IN (&#39;LT&#39;,&#39;MUOI&#39;))
 #4  - if:GOODS_CATEGORY_CODE IN (&#39;LT&#39;,&#39;MUOI&#39;) AND METHOD IN (&#39;NHAP_DCNB&#39;,&#39;NHAP_DCGCC&#39;)
     + if:GOODS_CATEGORY_CODE IN (&#39;LT&#39;,&#39;MUOI&#39;)
 #3  - if:METHOD='NHAP_DCNB'            + if:METHOD IN ('NHAP_DCNB','NHAP_DCGCC')
 #3' - if:NOT (METHOD='NHAP_DCNB')      + if:NOT (METHOD IN ('NHAP_DCNB','NHAP_DCGCC'))
```
Đúng 8 chỗ; ~30 điều kiện `DIRECTION=...` khác giữ nguyên.

## AC-2 · Render thử bằng bộ chọn khối thật của BE

Cú pháp `IN (...)` / `NOT (...)` / `AND` đã được bộ chọn khối `DocxTemplateBlocks` hỗ trợ (mẫu 261209b đã dùng `IN`; `DocxTemplateBlocksTest` 9/9 xanh).
Test mới `config-engine-service/src/test/java/.../service/impl/Bbgn261210SelectTest.java` đọc `BBGN-261210.docx`, gọi `DocxTemplateBlocks.select(...)` với `DIRECTION=IMPORT`:

| Ca | METHOD + GOODS_CATEGORY_CODE | Bên bàn giao | Bảng hàng | Kết quả |
|---|---|---|---|---|
| dcgccLt | NHAP_DCGCC + LT | điểm kho (`${DELIVERER_SITE}`, `${DELIVERER_ADDRESS}`; không `${DELIVERER_ORG}`) | "Tên hàng" (có Số bao), không "Tên VTHH" | PASS |
| dthauLt | NHAP_LTM_DTHAU + LT | nhà cung cấp (`${DELIVERER_ORG}`) | "Tên hàng" (có Số bao) | PASS |
| dcnbMuoi | NHAP_DCNB + MUOI | điểm kho | "Tên hàng" (có Số bao) | PASS |
| vatTu | NHAP_DTHAU + VT | nhà cung cấp | "Tên VTHH", không "Tên hàng" | PASS |

Lệnh (LEAD chạy lại 10/12 17:00): `gradlew :config-engine-service:test --tests "*Bbgn261210SelectTest" --tests "*DocxTemplateBlocksTest"` → EXIT 0; 4/4 + 9/9, 0 fail.
Giới hạn: test kiểm BƯỚC CHỌN KHỐI; bước thay placeholder (docx4j) không đổi so với 261209b nên không test lại.

## AC-3 · SQL + ROLLBACK (chạy thử, không `--execute`)

Tên tệp theo quy ước đặt tên SQL hiện có trong `db/` (tiền tố `update-nhap-hang-261210-`), khác tên gợi ý trong brief `update-bbgn-mau-in-261210.sql`:

| Tệp (`code/backend/config-engine-service/src/main/resources/db/`) | Mã tệp | Câu |
|---|---|---|
| `update-nhap-hang-261210-bbgn-mau-in-261210.sql` | `da8dffd53253` | 1 UPDATE `DOC_TYPE` (BBGN, chỉ khi đang trỏ 261209b) · 1 SELECT kiểm |
| `update-nhap-hang-261210-bbgn-mau-in-261210-ROLLBACK.sql` | `224b99d13491` | 1 UPDATE trả về 261209b (chỉ khi đang trỏ 261210) · 1 SELECT kiểm |

- UPDATE: `TEMPLATE_PATH = 'category/doc-templates/mauin-bbgn-261210/bbgn-261210.docx'`, `UPDATED_BY='bbgn-mau-in-261210'` (rollback: `bbgn-mau-in-261210-rb`). Không COMMIT trong tệp, không PL/SQL, không DDL. Chạy lại an toàn.
- `node tools/dev-sql-runner/run-dev-sql.js <tệp>` → "CHẠY THỬ — chưa kết nối DB", EXIT 0 cả 2 tệp.
- SELECT kiểm mong đợi sau chạy: 1 dòng BBGN, `TEMPLATE_PATH` = khoá 261210, `BAG_QTY_PH = 1`.
- Chạy thật (chỉ khi @thuongtd6 đồng ý, SAU khi upload): `--execute --confirm=da8dffd53253`, rồi `PUT /category/api/doc-type/refresh-cache`, F5.

## AC-4 · Trạng thái DEV + API upload

**DEV (MCP oracle chỉ đọc, 10/12):** `DOC_TYPE` BBGN: `TEMPLATE_PATH = category/doc-templates/mauin-bbgn-261209b/bbgn-261209b.docx`, `UPDATED_BY = bbgn-mau-in-261209b`.
`${GOODS.BAG_QTY}` **đã có** ở `DOC_TEMPLATE_FIELD` của BBGN (`STATUS=1`, 1 dòng, `UPDATED_BY = bbgn-mau-in-261208`) ⇒ SQL không cần thêm placeholder.

**API upload của Hệ thống › Quản lý File:**
- FE: `projects/dtnn/src/app/features/system/files-management/services/files-management.service.ts:22` → `apiDtnn.filesManagement.upload` = `/category/api/storage-folders/folders/upload` (`api.dtnn.import-category.const.ts:423`), bucket hằng `ims`.
- BE: `category-service` `StorageFolderController.java:48` → `StorageFolderServiceImpl.uploadFile` (:62).
- Gọi: `POST /category/api/storage-folders/folders/upload?bucket=ims&folderPath=category/doc-templates/mauin-bbgn-261210`
  `Content-Type: multipart/form-data`, phần `file` = tệp, kèm Bearer token người dùng.
- Khoá = `folderPath` + `/` + **tên tệp gốc** (không đổi tên, không timestamp; trùng khoá ⇒ 409). ⇒ Phải đổi tên `BBGN-261210.docx` thành **`bbgn-261210.docx`** (chữ thường) trước khi tải lên để khớp `TEMPLATE_PATH`.
- Trên màn: mở thư mục `category/doc-templates/`, tạo/mở `mauin-bbgn-261210`, bấm "Tải lên".
- KHÔNG gọi API này trong T-173.

## AC-5
Không upload, không chạy SQL thật, không ghi DEV (chỉ SELECT qua MCP chỉ đọc + chạy thử runner không kết nối DB). Báo cáo không chứa mật khẩu/khoá.

## Thứ tự deploy (chờ @thuongtd6)
1. Tải `bbgn-261210.docx` lên `category/doc-templates/mauin-bbgn-261210/` (Quản lý File).
2. `run-dev-sql.js update-nhap-hang-261210-bbgn-mau-in-261210.sql --execute --confirm=da8dffd53253`.
3. `PUT /category/api/doc-type/refresh-cache`, F5, "Xem văn bản" BBGN nháp ở luồng DCGCC + LT và DTHAU + LT.
Biên bản đã ký giữ tệp đã chốt lúc ký; chỉ bản nháp nhận mẫu mới. Khôi phục: tệp ROLLBACK (`--confirm=224b99d13491`).
