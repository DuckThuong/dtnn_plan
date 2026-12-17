# Rà đọc mã FE — D46, T11-9, T11-10, A72-lọc (T-369, con của T-360)

Chỉ đọc: không sửa code BE/FE, DB, docs/business. Nguồn: `plan and other/qlnh-14-12-2026/task-ton-dong-261214.md` dòng 61–64; TH = `plans/ra-soat-docs-261214/tong-hop-3-phan.md` (dòng 172, 221, 228, 229, 335). Đường dẫn FE tính từ `code/fe-angular/projects/dtnn/src/app/`. Chưa chạy giao diện thật; chỗ cần UI ghi rõ.

## D46 — Thứ tự nút LNK (Xóa → Xem văn bản → Gửi duyệt → Chỉnh sửa)

**Kết luận: KHỚP.**

Dẫn chứng:
- `features/document-dynamic/pages/dynamic-document-workspace/dynamic-document-workspace.component.ts:1712` `viewButtonOrder()` — ở màn Xem (form khoá) đặt CSS `order` theo `ACTION_POLICY.toolbarOrder`; `.html:1654` (submit), `:1714` (preview), `:1729` (delete), `:1741` (edit) dùng hàm này.
- DB DEV, `DOC_FIELD_RULE` (RULE_KIND=ACTION_POLICY, DIRECTION='IMPORT') của LNK: `toolbarOrder = ["approve","reject","cancel","delete","preview","submit","edit"]` ⇒ Xóa < Xem văn bản < Gửi duyệt < Chỉnh sửa.

Bước tiếp: không cần đưa vào lô docs. Cần kiểm UI nếu muốn xác nhận thứ tự hiển thị thật (các nút duyệt/từ chối/hủy chỉ hiện ở trạng thái Chờ duyệt).

## T11-9 — Bản sửa FE `defaultChoice` có đổi hành vi tự chọn ở BBBGHSO, DSDTQG không

**Kết luận: KHỚP — có đổi hành vi, đúng chủ ý.** Chỉ đổi khi SQL nguồn của ô trả cột `DEFAULT_CHOICE`.

Dẫn chứng:
- `features/document-dynamic/utils/document-default-expr.util.ts:52-61` `sourceFirstChoice`: có dòng được đánh dấu thì chỉ tự chọn dòng `defaultChoice === true`.
- `document-default-expr.util.ts:69-79` `soleChoice` (SOURCE_VALUE): có đánh dấu thì chỉ đếm dòng true.
- `dynamic-document-workspace.component.ts:8945-8947`: ô SOURCE_FIRST có đánh dấu mà không dòng nào true thì không tự chọn.
- BE `code/backend/config-engine-service/.../service/DocFieldOptionService.java:909-915` đọc alias `DEFAULT_CHOICE`.
- DB DEV (`DOC_TYPE_FIELD.SOURCE_REF`): `BBBGHSO.ATTACH_GOODS_ID` (SOURCE_FIRST, SQL có DEFAULT_CHOICE) và `DSDTQG.SERIAL_TYPE` (SOURCE_VALUE, RADIO, SQL có DEFAULT_CHOICE) chịu ảnh hưởng. `BBBGHSO.CONTRACT_GOODS_ID`, `ATTACH_GOODS_CATEGORY_ID`, `DSDTQG.BRANCH_UNIT_ID` không có DEFAULT_CHOICE ⇒ giữ hành vi cũ.

Bước tiếp: cần kiểm UI (chuyển D/SSO) để xác nhận dữ liệu thật của 2 ô bị ảnh hưởng chọn đúng dòng.

## T11-10 — Nút "KNCL sau khi nhập kho" hiện 2 lần

**Kết luận: LỖI — nguyên nhân ở dữ liệu BPMN, không phải mã FE.**

Dẫn chứng:
- FE chỉ vẽ `treeLabel` do BPMN cấp: `components/process-tree/process-tree.util.ts:293-295` (`label: n.treeLabel || n.label`), `:322`. Không có nhãn khai cứng trong FE.
- `plans/verify-261214/T-288/bpmn-deploy/NHAP_LTM_DTHAU.dev-sau.bpmn`: `grp_KTCL_SAU` (dòng 723-727, treeLabel "KNCL sau khi nhập kho", appliesWhen INSPECTION_KIND=1) và `grp_KTCL_SAU2` (dòng 960-965, name "KNCL sau khi nhập kho (độ kín)" nhưng treeLabel vẫn "KNCL sau khi nhập kho") ⇒ trùng nhãn.
- Trùng với ghi nhận ở `plans/E2E-261211/nhom-C/BAO-CAO.md:23`.

Bước tiếp: đề xuất mở Jira riêng — đổi treeLabel của `grp_KTCL_SAU2` thành "KNCL sau khi nhập kho (độ kín)" (việc BA/SA/DB). Lưu ý: đã đọc tệp BPMN sau T-288 trong plans, chưa đọc BPMN đang deploy trên DEV — cần đối chiếu khi mở Jira.

## A72-lọc — bin-card-list: Lọc nâng cao dùng ô Danh mục kho

**Kết luận: KHỚP** (bỏ [Unverified] của A72).

Dẫn chứng:
- `features/storage/bin-card/pages/bin-card-list/bin-card-list.component.html:80-104`: trong khối Lọc nâng cao (`:47-126`) có `cmm-treeselect inputId="filterLocation"` — ô cây kho, chọn mọi cấp, lọc thẻ của nút và nút con; nút Bỏ chọn ở `:95-101`.
- Nhãn ô là "Đơn vị/vị trí lưu kho" (`features/storage/bin-card/constants/bin-card.const.ts:141`), khớp docs `docs/business/docs/nhap-hang/luu-kho/the-kho.md:50` và `:105`. "Danh mục kho" là tên danh mục nguồn của cây, không phải nhãn ô.

Bước tiếp: cập nhật TH:335 / A72 sang "Đã khớp code" hoàn toàn; không cần kiểm UI thêm.
