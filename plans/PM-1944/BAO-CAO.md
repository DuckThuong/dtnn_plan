# PM-1944 — Bản in PNK: họ tên người ký ở ô Kế toán trưởng / Thủ trưởng đơn vị / Thủ kho (ký tay ngoài hệ thống)

Ngày 11/12/2026 · T-185 · Phạm vi đã chốt 11/12: CHỈ in họ tên lên bản in; ký vẫn tay ngoài hệ thống; không ký điện tử, không đổi quy trình.

## Kết luận
Cơ chế đã có từ 10/12 (mẫu + cấu hình DB đã chạy DEV, code đã merge main) — **không cần thêm mã / mẫu / cấu hình mới**. Phiếu 37391 render theo mẫu hiện tại trên BE local in đúng **Kế toán trưởng = "Luong KẾ TOÁN"**, **Thủ trưởng đơn vị = "Lương Thủ trưởng"**. Ô **Thủ kho trống do dữ liệu DEV**: người dùng `thukho_kv3` ("Thủ kho chi cục 3", có quyền Điểm kho Vũ Thư 90056) giữ chức vụ `TEST_TK` (POSITION_ID 9) chưa gắn vai `KEEPER`. Script sửa đã có sẵn (`docs/database/data-261210-chuc-vu-thu-kho-gan-vai-keeper.sql`, commit 4caf72e) nhưng **DEV chưa chạy**; mô phỏng bằng SELECT: chạy script xong ô Thủ kho in "Thủ kho chi cục 3".

## Cơ chế (theo cách PM-1930 làm cho LNK: mẫu mới có dòng họ tên dưới chỗ ký)
| Ô | Placeholder (mẫu `PNK-261210.docx`) | Nguồn (DOC_TEMPLATE_FIELD trên DEV) |
|---|---|---|
| Kế toán trưởng | `${CHIEF_ACCOUNTANT_NAME}` | `NH_SELECTED_LOCATION` + `OPTION_LABEL(NH_PNK_SIGNER_KTT)+EMPTY_IF_NO_LABEL` |
| Thủ trưởng đơn vị | `${BRANCH_LEADER_NAME}` | `OPTION_LABEL(NH_PNK_SIGNER_LEADER)+EMPTY_IF_NO_LABEL` |
| Thủ kho | `${KEEPER_NAME}` | `OPTION_LABEL(NH_PNK_SIGNER_KEEPER)+EMPTY_IF_NO_LABEL` |
| Người giao hàng · Người lập | `${DELIVERER_NAME}` · `${SIGN_CREATOR}` | giữ như cũ |

- Người giữ vai = người dùng còn hiệu lực, chức vụ có `SYNC_POSITION.SIGN_ROLE` = `CHIEF_ACCOUNTANT` / `BRANCH_LEADER` / `KEEPER`, có quyền Xem/Tác động ngay tại **Điểm kho hoặc Chi cục** của Ngăn/Lô đã chọn (cùng phạm vi luật người ký LNK, PM-1845).
- **Nhiều người cùng vai / không có ai ⇒ để trống cho ghi tay.** LNK ký trong hệ thống nên lấy người được chọn ở popup Người ký (`SIGNER_PLAN`); PNK ký ngoài, không có popup để chọn nên không tự đoán người.
- Dòng "NHÀ KHO … - ĐIỂM KHO …" là tiêu đề vị trí kho cho cụm Người lập · Thủ kho, giữ nguyên.

## AC-1 · Phiếu 37391 (PNK/0004/2026/CC-KV3, ĐCNB Muối, DEV chỉ đọc)
Cách chạy: config-engine local (`bootRun`, cùng DB DEV) + harness Playwright đăng nhập tài khoản Chi cục 3, chặn mọi request ghi (`BLOCKED []`, không có request ghi nào). Kịch bản: `ac1/s1944.cjs`.

| Bằng chứng | Kết quả |
|---|---|
| `GET /business-minutes/37391/render-current-template` (BE local) → `ac1/37391-mau-hien-tai.pdf` (SHA-256 `484A83D1…DDA0`), ảnh `ac1/37391-mau-hien-tai-p1.png` | KTT "Luong KẾ TOÁN" · Thủ trưởng "Lương Thủ trưởng" · Thủ kho trống · Người giao hàng "Phan Đình Phùng" · Người lập "luong_chicuc3" |
| Đối chiếu SELECT phân quyền kho (Ngăn/Lô 91891 → Điểm kho 90056 → Chi cục 90055) | CHIEF_ACCOUNTANT: 1 người `luong_kt_cc3` "Luong KẾ TOÁN" · BRANCH_LEADER: 1 người `luong_thutruong` "Lương Thủ trưởng" · KEEPER: 0 người |
| Mô phỏng sau script `data-261210-chuc-vu-thu-kho-gan-vai-keeper.sql` (SELECT coi TEST_TK là KEEPER) | KEEPER: "Thủ kho chi cục 3" |
| `GET /business-minutes/37391?includeDocument=true` (dữ liệu nút Xem văn bản) → `ac1/37391-xem-van-ban.pdf` | 37391 đang **Đã hủy**, ký ngoài (`EXTERNAL`): Xem văn bản trả tệp phê duyệt đã tải lên lúc 08/12 13:35 (DOCUMENT_LINK `EXTERNAL_APPROVAL`, sinh trước bản sửa) ⇒ không có họ tên. Đúng thiết kế: chứng từ đã trình trả bản đã chốt, không dựng lại. Phiếu nháp / mới lập in theo mẫu mới. |

## AC-2 · Không đổi quy trình ký
Không sửa BPMN, Hình thức gửi duyệt hay nút trên form PNK. Tệp liên quan PM-1944 (đều đã có trước đó):
- `code/backend/category-service/src/main/resources/doc-templates/PNK-261210.docx` (commit f4fd69ef0) — SHA-256 `ECE28EA9306106546FB97540CE12AD76846A576D9DD9321C0961D72B2BF93E56`
- `docs/database/data-261210-pnk-mau-in-ho-ten-nguoi-ky.sql` (+ `-ROLLBACK`) — commit 5426ea3, 3622955; DEV đã chạy 10/12
- `docs/database/data-261210-pnk-mau-in-ho-ten-trong-khi-khong-ro-nguoi.sql` (+ `-ROLLBACK`) — DEV đã chạy
- `docs/database/data-261210-chuc-vu-thu-kho-gan-vai-keeper.sql` (+ `-ROLLBACK`) — commit 4caf72e; **DEV chưa chạy**
- Test thêm (chưa commit): `config-engine-service/src/test/java/.../DocTemplateRenderServiceOptionLabelTest.java` — 2 ca `ac1Pnk…`

## AC-3 · Test (đọc XML `build/test-results/test`)
- Test đích: `DocTemplateRenderService*`, `DocxTemplateBlocksTest`, `LxkPrintSignaturesTest`, `DocSignedNameView*` → **207 test, 0 fail, 0 error** (gồm 2 ca PM-1944: in đúng họ tên 3 vai; không có / nhiều người thì in trống, không in ID Ngăn/Lô).
- Toàn module `:config-engine-service:test` → **416 tệp, 3187 test, 0 fail, 0 error, 68 skip** (EXIT 0).

SHA-256 script:
| Tệp | SHA-256 |
|---|---|
| data-261210-pnk-mau-in-ho-ten-nguoi-ky.sql | `9688FD568F4DAC56065EB48B9623AF583BC038820D1B6F79CEEA64EADEA39DCE` |
| data-261210-pnk-mau-in-ho-ten-nguoi-ky-ROLLBACK.sql | `DC4FF0BE3C4955875DEE80D2905FE43DAA7FF3A392FE7CD0D70B1AC25F035732` |
| data-261210-pnk-mau-in-ho-ten-trong-khi-khong-ro-nguoi.sql | `E0CBF8C440E53896CB512C05BFBD6CA9CED48108453810DD1C56B52977E8AE15` |
| data-261210-pnk-mau-in-ho-ten-trong-khi-khong-ro-nguoi-ROLLBACK.sql | `5B8735D63842338B7B845C8E98DDCBFE696790F04028249024F87B0CA14C78E2` |
| data-261210-chuc-vu-thu-kho-gan-vai-keeper.sql | `4B59E5303E20AD4FE919050965800E9087EA9AB97ED78404F8D9A060D246E7FA` |
| data-261210-chuc-vu-thu-kho-gan-vai-keeper-ROLLBACK.sql | `D06CAC654ED9CBE0DB4488AFE45338D5C716D26E2FD089FE731FA22D6BCC2102` |

## AC-4
Không ghi DEV (chỉ SELECT + GET; harness chặn mọi request ghi), không upload, không commit. BE local đã dừng.

## Việc chờ quyết
- Chạy `data-261210-chuc-vu-thu-kho-gan-vai-keeper.sql` trên DEV (ảnh hưởng: 8 người dùng còn hiệu lực giữ chức vụ TEST_TK thành Thủ kho ở kho họ có quyền; điểm kho có nhiều Thủ kho thì ô Thủ kho để trống cho ghi tay).
- Trả lời tester trên Jira: 37391 đã hủy và đã có tệp ký ngoài nên giữ bản cũ; kiểm lại bằng một PNK mới lập tại Điểm kho Vũ Thư sau khi chạy script trên.
