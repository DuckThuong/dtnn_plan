# Rà soát 4 vấn đề hiển thị Lệnh nhập kho / Quyết định (QLNH) — 23/12/2026

Giai đoạn **chỉ rà soát**: không sửa code, DB, cấu hình, mẫu in; không deploy. Bằng chứng ở `plans/RV4-261223/` (kịch bản `rv4.cjs`,
`cur.cjs`, log, PDF, ảnh). SQL đều là SELECT.

## A. Tổng quan

| Hạng mục | Kết quả |
|---|---|
| Số issue đã kiểm | 4/4 |
| Xác định được nguyên nhân | 4/4 (issue 1 cần BA chốt hướng xử lý) |
| Cần thêm dữ liệu / quyền | Không |
| Môi trường kiểm đủ (FE + BE + DB + Playwright) | **LOCAL**, **DEV**, **SIT**, **UAT** (SIT / UAT: tài khoản `C1_QLH_CV1` lấy từ sheet tài khoản, kịch bản `rv4-remote.cjs`) |
| Hạn chế | LOCAL: `render-current-template` lỗi 500 do tiến trình config-engine local lệch classpath (môi trường, không phải lỗi sản phẩm); DEV đã bù phần này |

Ghi chú môi trường: LOCAL = FE `:4400` + config-engine local `:8104` + **DB DEV** (cùng DB, cùng MinIO với DEV). Chứng từ trong ảnh anh gửi là
**UAT** — LNK 38728 `LNK/0002/2026/G12.32.01/G12.32.01.011`.

## B. Bảng kết quả theo môi trường

| Issue | LOCAL | DEV | UAT | SIT |
|---|---|---|---|---|
| 1. ĐVT Kg / Tấn | **CONFIRMED** — LNK 827: dòng lưu `UOM=5`, nguồn ô `[{5, Kg}]`, form "Kg"; hợp đồng `UOM=11` (Tấn) | **CONFIRMED** — như LOCAL; 1.084 dòng hợp đồng ghi Tấn mà hàng trong danh mục là Kg | **CONFIRMED** — LNK 38727 / 38728: nguồn ô `[{5, Kg}]`, form và PDF "Kg · 1.050 · 11.367.000 · 11.935.350.000"; QĐ 04, QĐ 1000T lưu `UOM=5`; `GOODS 1539.UOM=5`; hợp đồng `HD2600391208_2612081430` ghi `'Tấn'` do SYNC_JOB ghi (lần gần nhất 17:14). Trong ngày **không** có ai sửa tay `GOODS` / `AP_DOMAIN` / `DOC_GRID_ATTR.UOM` | **NOT REPRODUCED** — không LNK nào dùng hợp đồng ghi Tấn; LNK 31446 lưu `UOM=5`, 1.000.000 kg × 11.312 đ/kg (đã theo kg). Lưu ý: `SYNC_CONTRACT_GOODS.UOM` trên SIT trộn mã và tên ("5", "Tấn", "tấn", "Kg", "Kilôgam"); 26 dòng "Tấn / tấn" chưa khớp `GOODS_ID` |
| 2. Hình thức thanh toán | **CONFIRMED** — LNK 935 (Từ chối): form "Tiền mặt", PDF "ChuyenKhoan"; LNK 983: form trống, PDF "ChuyenKhoan" | **CONFIRMED** — như LOCAL (ảnh `DEV-lnk-935-form.png`) | **CONFIRMED** — LNK 38727 (Từ chối) lưu `PAYMENT_METHOD` rỗng; form hiện "**Chuyển khoản**", PDF Xem văn bản để **trống** (`...`). LNK 38728 (Đã duyệt) lưu "Chuyển khoản" — đồng nhất | **CONFIRMED** — LNK 31498 (**Đã duyệt**) lưu `PAYMENT_METHOD` rỗng; form hiện "**Chuyển khoản**" (theo hợp đồng), PDF Xem văn bản để **trống** |
| 3. Giá tiền xuống dòng | **CONFIRMED** (PDF bản đã trình LNK 827/935/983: `20850000` / `000`). Bản theo mẫu hiện hành: **BLOCKED** — config-engine local lỗi 500 `NoClassDefFoundError NamedByteArrayResource` (tiến trình local lệch classpath, không phải lỗi sản phẩm) | **CONFIRMED** — `render-current-template` LNK 827: `20.850.000.00` / `0` cả dòng hàng và dòng Cộng | **CONFIRMED** — LNK 38727 / 38728: `11.935.350.00` / `0` ở dòng hàng và dòng Cộng, cả bản đã trình lẫn `render-current-template` (mẫu UAT `0be40844-…`) | **CONFIRMED** — LNK 31446: `11.312.000.00` / `0` ở cả bản đã trình lẫn `render-current-template` (mẫu SIT là file khác `a987f3f0-…`) |
| 4. Chân ký TCKT | **CONFIRMED** — PDF in "Phòng TCKT" | **CONFIRMED** — mẫu `lnk-3chan-261209.docx` ghi cứng "Phòng TCKT"; BPMN `LNK_k2 name="Phòng TCKT"` | **CONFIRMED** — PDF LNK 38727 / 38728 (bản đã trình và mẫu hiện hành) in "Phòng TCKT"; BPMN UAT `LNK_k2 name="Phòng TCKT"` (10 quy trình) | **CONFIRMED** — PDF LNK 31446 / 31498 in "Phòng TCKT"; BPMN SIT (phiên bản mới hơn, vd DTHAU v60) `LNK_k2 name="Phòng TCKT"` |

## C. Phân tích chi tiết

### Issue 1 — ĐVT hiển thị Kg dù DB đã đổi sang Tấn

1. **Hiện trạng:** LNK, QĐ và popup Xem văn bản đều hiện Kg.
2. **Kết quả kiểm:**
   - Cả FE lẫn BE đều **không** ghi cứng Kg. ĐVT được **chụp vào từng dòng chứng từ lúc Lưu**.
   - Nguồn ĐVT là **danh mục hàng `GOODS.UOM`**, không phải ĐVT của hợp đồng.
3. **Dữ liệu DB:**

   | Nơi | UAT | DEV |
   |---|---|---|
   | `DOC_GRID_ATTR` LNK 38728 `GOODS.UOM` | `5` | (LNK 827) `5` |
   | QĐ `04/QĐ-CC-HN` `WH_ASSIGN.UOM`, QĐ `1000T/QĐ-CDT` `ALLOCATION.UOM` (15 dòng) | `5` | — |
   | `GOODS.UOM` hàng 1539 | `5` (sửa lần cuối 16/12, `song-xuan-fix-pm-2551-2553-261216`) | — |
   | `AP_DOMAIN UNIT` | `5`=Kg, `11`=Tấn | như UAT |
   | `SYNC_CONTRACT_GOODS.UOM` của hợp đồng | `'Tấn'` (dạng **tên**, do `SYNC_JOB` ghi, lần gần nhất 23/12 17:14) | mã `'11'` (dạng **mã**) |
   | Số lượng / đơn giá | Hợp đồng 1.050 Tấn × 11.367.000 đ/Tấn; LNK chép 1.050 × 11.367.000 nhưng gắn Kg; QĐ 04 giao 24.800 Kg | LNK 827 đã theo kg: 1.500.000 kg × 13.900 đ/kg |

4. **API response:** `GET field-options?code=LNK&fieldKey=UOM&gridKey=GOODS&p.GOODS_ID=…` trả `[{"value":"5","label":"Kg"}]` (LOCAL, DEV với hàng 1503; UAT với LNK 38727 / 38728).
5. **Source code liên quan:**
   - Cấu hình ô `DOC_TYPE_FIELD` LNK / `GOODS` / `UOM`: widget LABEL, chỉ đọc, nguồn SQL `SELECT g.UOM VALUE, NVL(u.NAME,g.UOM) LABEL FROM GOODS g LEFT JOIN AP_DOMAIN u ON u.TYPE='UNIT' AND u.CODE=g.UOM WHERE g.GOODS_ID=:GOODS_ID`. DEV và UAT giống nhau.
   - Mẫu in dùng `${GOODS_UOM}`.
   - FE `dynamic-document-workspace.component.ts` (`autoFillCol` khoảng dòng 9179): cột LABEL của bản đã lưu giữ nguyên giá trị đã lưu.
   - BE bộ đệm bản xem (`DocTemplateRenderServiceImpl.viewCacheKey`) băm toàn bộ `DOC_ATTR` / `DOC_GRID_ATTR`, nên **không** phải nguyên nhân; hạn đệm tối đa 60 giây.
6. **RCA:**
   - (a) ĐVT của LNK / QĐ lấy từ `GOODS.UOM` theo danh mục, không lấy từ hợp đồng. Sửa ĐVT trên hợp đồng (`SYNC_CONTRACT_GOODS`) không ảnh hưởng gì.
   - (b) Giá trị được chụp vào `DOC_GRID_ATTR` lúc Lưu. Chứng từ đã lập không đổi theo danh mục; bản đã trình (Chờ duyệt / Đã duyệt / Từ chối) còn xem từ file đóng băng.
   - (c) **Lỗi dữ liệu nghiệp vụ thật sự:** hợp đồng đồng bộ dùng Tấn, còn hệ thống dùng kg (md `lenh-nhap-kho.md:38, 173`: "Lương thực, muối: **kg**"). **Không có bước quy đổi**, nên LNK in "1.050 Kg × 11.367.000 = 11.935.350.000": nhãn Kg nhưng số lượng và đơn giá đang theo Tấn.
   - (d) Trên UAT, chữ "Tấn" chỉ có ở `SYNC_CONTRACT_GOODS` (dòng 4674, hợp đồng `HD2600391208_2612081430`). Dòng này do `SYNC_JOB` ghi từ hệ thống hợp đồng nguồn, không phải sửa tay. Trong ngày 23/12 không có bản ghi `GOODS`, `AP_DOMAIN` nào được cập nhật. `DOC_GRID_ATTR.UOM` của các chứng từ 38705–38733 đều là `5` từ lúc tạo.
7. **Phạm vi:** mọi chứng từ nhập có dòng hàng chép từ hợp đồng (LNK, PNK, BBGN…) và QĐ giao chỉ tiêu.
   - DEV: 1.084 dòng hợp đồng ghi Tấn mà danh mục Kg.
   - UAT: 1 dòng.
   - Cột `SYNC_CONTRACT_GOODS.UOM` khác định dạng giữa môi trường: DEV lưu mã, UAT lưu tên.
8. **Phương án đề xuất** (cần BA / anh chốt):
   - **(A)** Theo md (kg): job đồng bộ hợp đồng quy đổi Tấn → kg (số lượng × 1000, đơn giá ÷ 1000) khi ghi `SYNC_CONTRACT_GOODS` (liên quan task #24 D15 `SYNC_CONTRACT_GOODS → GOODS`).
   - **(B)** Hiện ĐVT theo hợp đồng: đổi nguồn ô UOM sang ĐVT của dòng hợp đồng. Hướng này trái md "LT / muối là kg".
   - Cả hai hướng đều **không** sửa lại chứng từ đã duyệt.
9. **Rủi ro:**
   - Quy đổi làm lệch số liệu với QĐ / tồn kho đã ghi theo kg.
   - Chứng từ cũ đã duyệt giữ nguyên.
   - `SYNC_CONTRACT_GOODS.UOM` lúc là mã, lúc là tên, cần chuẩn hoá trước khi quy đổi.
10. **Test sau khi sửa:** đồng bộ hợp đồng Tấn → LNK mới hiện kg với SL ×1000; QĐ / PNK / Thẻ kho cộng đúng; LNK cũ Đã duyệt không đổi.

### Issue 2 — Hình thức thanh toán: form và popup không đồng nhất

1. **Hiện trạng:** khi thanh toán trống, form vẫn hiện giá trị, còn popup thì không.
2. **Kết quả kiểm:** form và popup đọc **hai nguồn khác nhau**.

   | Chứng từ | Trạng thái | Đã lưu (`DOC_ATTR`) | Hợp đồng hiện tại | Form | Popup Xem văn bản |
   |---|---|---|---|---|---|
   | **UAT LNK 38727** | Từ chối | rỗng (15:52) | `CHUYEN_KHOAN` | **"Chuyển khoản"** | **trống** (`...`) |
   | UAT LNK 38728 | Đã duyệt | "Chuyển khoản" | `CHUYEN_KHOAN` | "Chuyển khoản" | "Chuyển khoản" — đồng nhất |
   | DEV / LOCAL LNK 935 | Từ chối | `ChuyenKhoan` | `TIEN_MAT` | **"Tiền mặt"** | **"ChuyenKhoan"** |
   | DEV / LOCAL LNK 983 | Từ chối | `ChuyenKhoan` | rỗng | **trống** | **"ChuyenKhoan"** |
   | **SIT LNK 31498** | **Đã duyệt** | **rỗng** | `CHUYEN_KHOAN` | **"Chuyển khoản"** | **trống** |
   | DEV / LOCAL LNK 827 | Đã duyệt | `ChuyenKhoan` | `TIEN_MAT` | "ChuyenKhoan" (giữ giá trị đã lưu) | "ChuyenKhoan" — đồng nhất |

3. **Dữ liệu DB:** `DOC_ATTR.PAYMENT_METHOD` (DOC_ATTR, dạng chữ); `SYNC_CONTRACT.PAYMENT_METHOD` (mã `CHUYEN_KHOAN` / `TIEN_MAT`).
   - Không có ca chuỗi rỗng `''` (Oracle lưu như NULL).
   - DEV còn bản cũ lưu mã thô `ChuyenKhoan` / `TienMat`.
4. **API response:**
   - `field-options PAYMENT_METHOD` LNK 935 → `[{"value":"Tiền mặt"}]`.
   - LNK 983 → `[{}]` (hợp đồng rỗng).
5. **Source code liên quan:**
   - Ô `PAYMENT_METHOD` (field 32240, giống nhau ở DEV và UAT): LABEL, chỉ đọc, nguồn SQL `SYNC_CONTRACT.PAYMENT_METHOD` theo `CONTRACT_NO`.
   - FE `dynamic-document-workspace.component.ts:6072` (`fillHeaderOptionDefault`): ô LABEL có giá trị đã lưu **rỗng** ⇒ **luôn** tự điền lựa chọn duy nhất của nguồn (`isEmptyValue(current)`), **không xét trạng thái chứng từ**.
   - FE `dynamic-document-workspace.component.ts:6344-6362` (`isStaleAutoLabel`, `savedLabelFollowsSource`): bản **Dự thảo / Từ chối** có giá trị khác nguồn ⇒ hiện theo **nguồn hiện tại**; bản đã gửi duyệt trở đi giữ giá trị đã lưu (chỉ khi giá trị đã lưu **khác rỗng**).
   - BE `DocTemplateRenderServiceImpl.renderForView`: popup lấy **giá trị đã lưu**, hoặc bản đã trình đối với chứng từ đã gửi duyệt / bị Từ chối.
   - Mẫu in đặt `${PAYMENT_METHOD}` thẳng vào ô, không có xử lý riêng khi rỗng.
6. **RCA:**
   - Không phải lỗi render NULL. Form và popup đọc hai nguồn khác nhau qua hai nhánh FE:
   - **(i) Giá trị đã lưu rỗng (đúng ca anh mô tả):** `:6072` luôn tự điền theo hợp đồng hiện tại ở **mọi trạng thái**, kể cả Đã duyệt (SIT 31498) và Từ chối (UAT 38727), trong khi popup in giá trị đã lưu (rỗng).
   - **(ii) Giá trị đã lưu khác hợp đồng hiện tại:** với bản Dự thảo / Từ chối, FE cố ý hiện **giá trị sẽ ghi ở lần Lưu sau**, trong khi popup in **giá trị đã lưu / đã trình** (DEV 935, 983).
   - Khi hợp đồng đổi (hoặc mới có PTTT) sau lần lưu, hai nơi lệch nhau.
   - Ở UAT, hợp đồng được đồng bộ / cập nhật nhiều lần trong ngày (LNK 38727 lưu lúc 15:52 khi hợp đồng có lẽ chưa có PTTT; 38728 lập lúc 16:10 thì đã có). [Inference] thời điểm hợp đồng có PTTT suy từ 2 bản lưu; DB không lưu lịch sử hợp đồng.
7. **Phạm vi:** mọi ô LABEL lấy từ nguồn ngoài chứng từ (Nhà cung cấp, Địa chỉ, ĐVT…) trên bản Dự thảo / Từ chối. Không chỉ riêng PTTT.
8. **Phương án đề xuất** (cần anh chốt hành vi):
   - **(A)** Bản đã gửi duyệt trở đi (Chờ duyệt / Đã duyệt / Đã hủy): **không** tự điền ô LABEL rỗng — thêm điều kiện trạng thái (như `savedLabelFollowsSource`) vào `isEmptyValue(current)` ở `:6072`. Bản Từ chối: form hiện giá trị đã lưu (giống popup), kèm gợi ý "Hợp đồng nay là X — Lưu để cập nhật".
   - **(B)** Giữ hành vi form; khi người dùng bấm Xem văn bản bản Dự thảo / Từ chối thì dựng từ dữ liệu form (`render-preview`). Bản trình thì không đổi.
   - **Kèm theo:** chuẩn hoá giá trị cũ lưu mã thô (`ChuyenKhoan`, `TienMat`) sang chữ, hoặc thêm ánh xạ khi in.
   - Khi PTTT thật sự trống (ĐCNB: md `lenh-nhap-kho.md:78` "để trống"), cả form lẫn popup đều trống.
9. **Rủi ro:** đổi hành vi FE ảnh hưởng mọi ô LABEL trên mọi loại chứng từ, không riêng PTTT. Cần giới hạn đúng phạm vi.
10. **Test sau khi sửa:**
    - LNK Từ chối có hợp đồng đổi PTTT: form và popup thống nhất.
    - Dự thảo lưu lại: popup theo giá trị mới.
    - ĐCNB: PTTT trống ở cả hai nơi.
    - Bản Đã duyệt không đổi.

### Issue 3 — Giá tiền xuống dòng trong Xem văn bản

1. **Hiện trạng:** Thành tiền 11–14 chữ số bị gãy sang dòng thứ hai (ảnh UAT: `11.935.350.00` / `0`).
2. **Kết quả kiểm:**
   - DEV `render-current-template` LNK 827 in `20.850.000.00` / `0` ở dòng hàng và dòng Cộng. Bản đã trình cũ cũng gãy (`20850000` / `000`).
   - UAT LNK 38727 / 38728 in `11.935.350.00` / `0` ở dòng hàng và dòng Cộng, cả bản đã trình lẫn mẫu hiện hành.
   - SIT LNK 31446 in `11.312.000.00` / `0`.
3. **Dữ liệu:** Thành tiền 20.850.000.000 (DEV), 11.935.350.000 (UAT), 11.312.000.000 (SIT). Định dạng số có dấu chấm do BE dựng.
4. **API:** `GET business-minutes/{id}/render?view=true` (popup), `GET …/render-current-template` (mẫu hiện hành). PDF ở `plans/RV4-261223/anh/`.
5. **Source / mẫu liên quan:**
   - Mẫu DEV `category/doc-templates/mauin-lnk-3chan-261209/lnk-3chan-261209.docx`, đổi sang PDF bằng LibreOffice (`LibreOfficeHttpPdfConverter` → file-convert-service).
   - Bảng `tblLayout=fixed`, rộng 9.411 twip (vừa khít bề ngang trang A4 lề 1531 / 964). Font Times New Roman 11pt. Lề ô trái / phải mặc định 108 twip.
   - Biến thể bảng không có cột Ký hiệu (khớp ảnh): STT 600 · Tên hàng 1760 · ĐVT 600 · SL 1000 · **Đơn giá 1200** · **Thành tiền 1450** · Ghi chú 921 twip.
   - Bên trái bảng có cột "Hình thức thanh toán" 1700 cộng cột đệm 180 twip.
   - Biến thể có Ký hiệu: Thành tiền cũng 1450.
6. **RCA:**
   - Ô Thành tiền quá hẹp: 1450 − 216 lề ≈ 1234 twip chữ. Một số 14 ký tự như "11.935.350.000" ở 11pt cần khoảng 1375 twip.
   - LibreOffice ngắt ở ký tự cuối. Không do CSS: đây là bản PDF dựng từ mẫu Word, không phải HTML.
   - [Inference] Bề rộng chữ tính theo độ rộng chữ số Times New Roman (0,5em) và dấu chấm (0,25em); chưa đo trực tiếp trong LibreOffice.
7. **Phạm vi:** LNK (2 biến thể bảng). Ô Đơn giá 1200 sẽ gãy khi đơn giá từ 11 ký tự trở lên. Mẫu UAT / SIT là file khác nhưng PDF gãy y hệt DEV. [Inference] Độ rộng cột tương tự; em chưa mở file docx UAT / SIT để đo.
8. **Phương án đề xuất:**
   - Chia lại độ rộng cột trong mẫu (không bớt nội dung): Thành tiền 1450 → khoảng 1750, Đơn giá 1200 → khoảng 1300. Lấy phần chênh từ "Tên, quy cách hàng hóa" (1760 → khoảng 1360), vì tên hàng vốn xuống dòng được.
   - Có thể kèm cỡ chữ 10pt cho riêng các ô số.
   - [Unverified] `w:noWrap` trên ô số: chưa kiểm LibreOffice có tôn trọng không. Không dùng làm giải pháp chính.
   - Chỉ sửa mẫu in, không sửa code. Mẫu nằm trên MinIO từng môi trường (DEV và UAT khác file).
9. **Rủi ro:**
   - Tên hàng dài xuống nhiều dòng hơn.
   - Phải sửa cả 2 biến thể bảng trong cùng mẫu, và mẫu ở từng môi trường.
   - Bản đã trình / đã duyệt không đổi (file đóng băng).
10. **Test sau khi sửa:** Thành tiền 15 chữ số (≥ 100 tỷ), đơn giá 11 chữ số, tên hàng dài, 1 và nhiều dòng; xem trên LOCAL / DEV / UAT / SIT.

### Issue 4 — Chân ký "Phòng TCKT" viết tắt

1. **Hiện trạng:** chân ký LNK in "Phòng TCKT".
2. **Kết quả kiểm:** chữ "Phòng TCKT" nằm ở 2 nơi.
   - **(a)** Mẫu in LNK, bảng chân ký "Người viết lệnh · **Phòng TCKT** · Thủ trưởng đơn vị". Đây là chữ **ghi cứng** trong file docx, không lấy từ DB.
   - **(b)** Tên bước BPMN `LNK_k2 name="Phòng TCKT"` ở **10 quy trình nhập** (DEV = UAT cùng phiên bản). Tên này hiện trên giao diện, vd banner "Từ chối tại khối Phòng TCKT" (ảnh `DEV-lnk-935-form.png`), popup Người ký, Việc của tôi, lịch sử ký.
3. **Dữ liệu:**
   - `DOC_TYPE.TEMPLATE_PATH` LNK: DEV `…/lnk-3chan-261209.docx`; UAT `0be40844-…/77e94fdb-…`; SIT `a987f3f0-…/da1b6606-…`. Ba file khác nhau nhưng PDF cả ba môi trường đều in "Phòng TCKT".
   - Khung chữ ký số trên PDF UAT 38728 in thông tin người ký "Phòng Tài chính - Kế toán - Trưởng phòng" (lấy từ tài khoản ký). Chỉ nhãn cột chân ký là viết tắt.
   - `ACTION_POLICY.signatureRows` (cơ chế đổi nhãn chân ký có sẵn) chỉ khai cho **LXK** (rule 13776, đổi sang "Phòng Tài chính kế toán"). LNK **không** có.
4. **md:**
   - `lenh-nhap-kho.md:120` và `quy-uoc-ql-nk.md:161`: khối ký thứ hai là "**Tài chính – Kế toán**" (BA chốt vòng 56).
   - md không có chữ "Phòng". **Anh chốt 23/12: "Phòng Tài chính – Kế toán".**
5. **Source liên quan:**
   - `DocxSignatureRows` (config-engine) + `ACTION_POLICY.signatureRows`.
   - BPMN repo `category-service/src/main/resources/db/nhap-hang-md-20261021/workflows/*.bpmn` (bản trên engine deploy tay).
   - FE `sign-chain-panel.util.ts:32-37` giữ nguyên chữ viết tắt in hoa khi hiển thị tên bước.
6. **RCA:** nhãn viết tắt ghi cứng ở mẫu in và ở tên bước BPMN, lệch với md ("Tài chính – Kế toán").
7. **Phạm vi:**
   - Mẫu in: chỉ LNK có "TCKT" ở chân ký. BBĐC và QĐXH có chữ "TCKT" trong phần *Nơi nhận* / số bản lưu, không phải chân ký, nên nằm ngoài phạm vi.
   - BPMN: 10 quy trình nhập. Bản đã trình / đã duyệt giữ chữ cũ (file đóng băng, process instance gắn phiên bản cũ).
8. **Phương án đề xuất:**
   - **(1)** Không sửa file mẫu: khai `ACTION_POLICY.signatureRows` cho LNK (DB, giống LXK) đổi "Phòng TCKT" → chữ đã chốt, `preventSplit`. Có ROLLBACK, áp mọi môi trường (mẫu UAT khác file nhưng cơ chế khớp theo chữ). **Hoặc**
   - **(2)** Sửa trực tiếp mẫu docx ở từng môi trường.
   - Tên bước BPMN đổi bằng cách deploy BPMN mới (thủ công, `WF_DRAFT`). Chỉ hồ sơ mới nhận tên mới.
9. **Rủi ro:**
   - Chữ dài hơn có thể xuống dòng trong ô 3133 twip (cần xem lại).
   - Đổi tên bước BPMN làm thay đổi chuỗi hiển thị ở thông báo / lịch sử. Hồ sơ đang chạy vẫn tên cũ.
10. **Test sau khi sửa:**
    - In LNK Dự thảo / Đã duyệt mới ra đúng chữ.
    - LNK cũ không đổi.
    - Popup Người ký / banner Từ chối hiện tên mới với hồ sơ mới.
    - LXK không bị ảnh hưởng.

## D. Bằng chứng

- Thư mục `plans/RV4-261223/`:
  - `anh/LOCAL-lnk-{827,935,983}*.pdf|png`, `anh/DEV-lnk-{827,935,983}*.pdf|png`, `anh/DEV-lnk-827-mau-hien-hanh.pdf`;
  - `anh/SIT-lnk-{31446,31498}*.pdf|png`, `anh/UAT-lnk-{38727,38728}*.pdf|png` (kèm `-mau-hien-hanh.pdf`, `-form.png`);
  - log `log-LOCAL.txt`, `log-DEV.txt`, `log-SIT.txt`, `log-UAT.txt`;
  - mọi lần chạy `BLOCKED []` (không request ghi nào).
- SQL SELECT đã dùng (DEV / SIT / UAT): `DOC_GRID_ATTR` theo `UNIT_PRICE=11367000`; `DOC_ATTR` LNK 38727 / 38728; `AP_DOMAIN TYPE IN ('UNIT','UNIT_QTY_SCALE')`; `GOODS.UOM`; `SYNC_CONTRACT(_GOODS)`; `DOC_TYPE_FIELD` LNK `UOM` / `PAYMENT_METHOD`; `DOC_TYPE.TEMPLATE_PATH`; `DOC_FIELD_RULE` `signatureRows`; `ACT_RE_PROCDEF` + `ACT_GE_BYTEARRAY` (tên bước `LNK_k2`).
- Mẫu in DEV đã tải (chỉ đọc): LNK, QDNH và 18 mẫu nhập / xuất khác để quét chữ "TCKT".

## E. Kế hoạch triển khai dự kiến

| Thứ tự | Issue | Loại | Phụ thuộc |
|---|---|---|---|
| 1 | Issue 4 — chân ký | Cấu hình DB (`signatureRows`) hoặc mẫu in + BPMN | Đã chốt chữ: "Phòng Tài chính – Kế toán" (anh, 23/12) |
| 2 | Issue 3 — giá tiền xuống dòng | Chỉ mẫu in (độ rộng cột) | Sửa mẫu riêng từng môi trường (DEV / SIT / UAT khác file); độc lập với code |
| 3 | Issue 2 — PTTT | FE (hành vi ô LABEL bản Dự thảo / Từ chối) + dữ liệu cũ mã thô | Anh chốt hướng A / B |
| 4 | Issue 1 — ĐVT | BE job đồng bộ hợp đồng (quy đổi) hoặc nguồn ô UOM | **BA chốt** (md nói kg, hợp đồng nguồn dùng Tấn); liên quan task #24 D15 |

Regression: in và xem LNK / QĐ / PNK / BBGN các trạng thái; Thẻ kho / tồn kho với số lượng sau quy đổi; LXK (cùng cơ chế `signatureRows`).

## Rà soát mở rộng issue 3: chứng từ khác có số tương tự (DEV, 23/12)

Cách kiểm:
- **(1) Tính:** quét 18 mẫu in DEV (`quet-o-so-mau-in.cjs` → `quet-o-so-mau-in-DEV.tsv`). Với mỗi ô in số, tính số chữ số tối đa vừa một dòng từ độ rộng ô, lề và cỡ chữ. Cách tính khớp với LNK đã thấy thật (Thành tiền tối đa 10 chữ số).
- **(2) Dựng thật:** `render-current-template` (GET, `BLOCKED []`) cho chứng từ DEV có số lớn nhất từng loại. PDF và ảnh ở `anh-khac/`.

| Chứng từ | Chứng từ DEV đã dựng | Kết quả | Ô gãy | Nguyên nhân |
|---|---|---|---|---|
| **PNK** | 37785 (Đã duyệt), 29619 | **CONFIRMED** | Đơn giá `15.000.` / `000`; Thành tiền + Cộng `37.500.000` / `.000` | Đơn giá 8 chữ số tối đa 7; Tổng thành tiền tối đa 8 chữ số |
| **PXK** | 37699, 2197 (Đã duyệt) | **CONFIRMED** | SL `5.000,00` / `0`; Đơn giá `185.00` / `0.000,` / `000`; Thành tiền + Cộng | Cột hẹp (Đơn giá 907 twip) **và** định dạng `#,##0.000` (mọi số có thêm `,000`) |
| **LXK** | 3266, 2196 | **CONFIRMED** | Đơn giá `185.000.000,0` / `00`; Thành tiền `925.000.000,00` / `0`; SL | Định dạng `#,##0.000` + cột Thành tiền tối đa 11 ký tự số |
| **PHH** | 26235 (Đã duyệt) | **CONFIRMED** | Đơn giá `9.800.` / `000,00` / `0`; Thành tiền `9.800.000,0` / `00` (số chỉ 7 chữ số) | Định dạng `#,##0.000` + Đơn giá 907 twip |
| **BBGN** | 21881, 38370 | **CONFIRMED** | Đơn giá `250.000.` / `000` | Đơn giá tối đa 8 chữ số; Thành tiền tối đa 9 (10 chữ số trở lên sẽ gãy) |
| **QĐ nhập hàng** (gói thầu) | 820 (Đã duyệt) | **CONFIRMED** | SL `1.500.0` / `00` (kg); Thành tiền + Tổng cộng `20.850.000` / `.000` | Lưới `IMPORT_PACKAGE`: SL tối đa 5, Đơn giá 5, Thành tiền 8 chữ số |
| QĐ nhập hàng (giao điểm kho) | — (DEV chưa có dòng tiền) | Tính | Thành tiền `WH_ASSIGN_AMOUNT` tối đa 10 chữ số | Giống LNK |
| **BBĐC** | 1949 (dữ liệu test 333.333.323) | **CONFIRMED**; dữ liệu thật: Tính | SL thực hiện `333.333.` / `323` | Ô SL tối đa 6 chữ số. [Inference] 1.500.000 kg (7 chữ số) cũng gãy |
| BKPN | — | Tính | Tổng SL tối đa 6 chữ số (DEV lớn nhất 6) | Sát ngưỡng |
| LNK (biến thể có Ký hiệu) | — | Tính | SL tối đa 6 chữ số (DEV có 7) | Đã nới trong mẫu 261223 |
| QĐXH, BKCH, Thẻ kho, Thẻ kiểm kê, BBXNKL | — | Không thấy nguy cơ | — | Ô đủ rộng so với số liệu DEV |

Ghi chú:
- PXK / LXK / PHH thuộc nhóm xuất. `DOC_TEMPLATE_FIELD.FORMAT_PATTERN` = `#,##0.000` cho cả tiền và số lượng, nên "5" in thành "5,000" và "925.000.000" thành "925.000.000,000". Cần BA / nhóm xuất chốt có giữ 3 số lẻ không.
- Nhóm nhập dùng `#,##0` (tiền) và `#,##0.###` / `#,##0.##` (số lượng), không có đuôi thừa.
- UAT: có PNK 38733 / 38738 thành tiền 10–11 chữ số. Không dựng PDF được vì màn đăng nhập UAT (23/12 tối) đã thêm bước **OTP** cho "Đăng nhập bằng tài khoản". Mẫu UAT là file khác, chưa kiểm.
- Hướng sửa giống LNK: chia lại độ rộng cột trong mẫu từng loại. Với nhóm xuất, cần chốt định dạng số trước.
- **Anh chốt 23/12: sửa luôn PNK, BBGN, QĐ, BBĐC** (xem mục "Issue 3 + 4: đã làm"). Nhóm xuất chờ chốt định dạng.

## Chị Lương xác nhận 23/12

| Issue | Xác nhận | Xử lý |
|---|---|---|
| 1. ĐVT | Hệ thống hợp đồng nguồn trả Tấn, chưa biết sửa thế nào | Tạm thời sửa tay ở **nguồn hợp đồng** (xem dưới). Sửa gốc (quy đổi khi đồng bộ) chờ BA |
| 2. PTTT | LNK lập mới đã hiện hình thức thanh toán | Không sửa. Chỉ lệch ở chứng từ lưu **trước** khi hợp đồng có PTTT |
| 3. Giá xuống dòng | Sửa được thì sửa | Mẫu `LNK-3chan-261223.docx`: chia lại độ rộng cột |
| 4. Chân ký | Đã chốt chữ, "nhìn cân đối là ok" | Cùng mẫu 261223: "Phòng Tài chính – Kế toán" (một dòng, cân giữa 3 cột) |

**Issue 1: cách sửa tay để LNK hiện đúng (theo kg)**

- Trên form LNK **không** sửa tay được:
  - Đơn giá chỉ đọc, lấy theo hợp đồng.
  - Số lượng bị luật `SUM_SCOPED` chặn không vượt số lượng hợp đồng (1.050).
- Sửa trực tiếp `SYNC_CONTRACT_GOODS` trong DB **không bền**: `SYNC_JOB` ghi lại dòng 4674 nhiều lần trong ngày (17:14, rồi 17:25).
- Cách được: bên hệ thống hợp đồng sửa dòng hàng của hợp đồng `HD2600391208_2612081430` theo kg:
  - ĐVT: kg
  - Số lượng: 1.050.000
  - Đơn giá: 11.367
  - Thành tiền giữ nguyên 11.935.350.000
- Sau lượt đồng bộ kế tiếp, **lập LNK mới**. LNK 38728 Đã duyệt giữ nguyên.
- Lưu ý dữ liệu test: QĐ `04/QĐ-CC-HN` giao điểm kho 24.800 kg, còn hợp đồng là 1.050 tấn (= 1.050.000 kg). Hai số không khớp nhau. Luật số lượng của hình thức đấu thầu chỉ so với hợp đồng.
- Không nên đổi `GOODS.UOM` của hàng 1539 sang Tấn: làm lệch QĐ, phiếu và thẻ kho đã ghi theo kg.

**Issue 3 + 4: đã làm, đã lên DEV 23/12 18:20**

Mẫu mới ở `code/backend/category-service/src/main/resources/doc-templates/`, công cụ dựng ở `plans/MAUIN-COT-SO-261223/`.

| Mẫu mới (SHA12) | Gốc (đang chạy DEV) | Thay đổi |
|---|---|---|
| `LNK-3chan-261223.docx` (`7E84D9D5F24B`) | `LNK-3chan-261209` | Không Ký hiệu: STT 550 · Tên 1461 · ĐVT 600 · SL 1100 · Đơn giá 1250 · Thành tiền 1700 · Ghi chú 870. Có Ký hiệu: SL 850→1000, Đơn giá 1200→1250, Thành tiền 1450→1600. Chân ký "Phòng Tài chính – Kế toán" |
| `PNK-261223.docx` (`23188999B61D`) | `PNK-261218` | SL 1050→1120 (x2), Đơn giá 850→1250, Thành tiền 1150→1650; bớt Tên 3221→2431, Mã số 1250→1100, ĐVT 800→700 |
| `BBGN-261223.docx` (`BFA760AC8A76`) | `BBGN-261216` | Bảng nhập VT: Đơn giá 1077→1450, SL 1300→1350, Tên bớt. Bảng nhập LT / muối: Đơn giá 1150→1300, SL 1300→1350, Thành tiền 2000→1850. **Bảng chiều xuất giữ nguyên** |
| `QDNH-261223.docx` (`65E741A431D3`) | `QDNH-261220b` (chỉ có trên DEV, đã đưa bản gốc vào repo) | Gói thầu: SL 845→1120, Đơn giá 845→1220, Thành tiền 1127→1570; bớt các cột chữ. Giao điểm kho: SL 1100→1150, Thành tiền 1400→1650; Địa điểm bớt |
| `BBDC-261223.docx` (`55190A2F6369`) | `v55so-bbdc-261218-moc-ky` (chỉ có trên DEV, bản gốc đưa vào repo `BBDC-261218-moc-ky.docx`) | SL theo HĐ / thực hiện 1000→1200, Tăng / Giảm 800→900, Số bao bì 711→780; bớt Ngăn kho 1600→1300, Số chứng từ nhập 2250→1881 |

- Chỉ đổi độ rộng cột lưới (`gridCol` / `tcW`). Tổng bề ngang từng bảng giữ nguyên. Không đổi chữ, gộp ô, placeholder (trừ nhãn chân ký LNK). Code ký LNK dò theo mốc `LNK-SIGN-n` nên đổi nhãn không ảnh hưởng.
- Script gộp (một việc một script): `config-engine-service/.../db/update-nhap-hang-261223-mau-in-cot-so-chan-ky.sql` + `-ROLLBACK.sql`. 5 `UPDATE DOC_TYPE.TEMPLATE_PATH`, mỗi câu chỉ áp khi đang là bản DEV trước đó; SIT / UAT 0 dòng.
- Unit test `Lnk261223MauInTest` 6/6, `MauInCotSo261223Test` 20/20. Kiểm:
  - chỉ `document.xml` đổi;
  - bỏ độ rộng thì hai bản trùng khít;
  - đúng các bảng theo kế hoạch đổi lưới;
  - ô số đủ rộng;
  - SHA trong script khớp tệp.
- Xem thử (điền số lớn: tiền 123.456.789.012, đơn giá 250.000.000, SL 10.000.000; chuyển PDF qua LibreOffice DEV):
  - Bản cũ: gãy ở PNK, BBGN, QĐ, BBĐC.
  - Bản mới: hết gãy, trừ bảng chiều xuất của BBGN (cố ý giữ).
  - LNK có Ký hiệu chỉ đủ tới 14 ký tự tiền (dưới 100 tỷ).
- SIT / UAT: mẫu là file khác, phải tải mẫu đang chạy về và dựng bản riêng.
- Tên bước BPMN `LNK_k2` vẫn là "Phòng TCKT" (hiện ở banner / popup Người ký). Chưa đổi.

**Đã chạy DEV 23/12 (anh đồng ý)**

| Giờ | Việc | Kết quả |
|---|---|---|
| 18:19 | Upload 5 tệp (`tools/dev-sql-runner/dev-upload.js`) vào `ims:category/doc-templates/mauin-{lnk-3chan,pnk,bbgn,qdnh,bbdc}-261223/` | HTTP 200 x5; tải ngược về SHA khớp cả 5 |
| 18:20 | Script `update-nhap-hang-261223-mau-in-cot-so-chan-ky.sql`, mã `efc519b1d80d` | 5 dòng, COMMIT. `TEMPLATE_PATH` 5 loại = khoá 261223, `UPDATED_BY=mau-in-cot-so-261223` |
| 18:20 | `PUT /category/api/doc-type/refresh-cache` | HTTP 200 |

ROLLBACK: `update-nhap-hang-261223-mau-in-cot-so-chan-ky-ROLLBACK.sql` (trả 5 khoá cũ). Tệp 261223 trên ims giữ lại.

**E2E DEV sau khi đổi** (tài khoản `admin_dtnn`, chặn mọi request ghi, `BLOCKED []`; PDF / ảnh `plans/RV4-261223/anh-sau-sua/`, log `log-DEV-sau-sua.txt`)

| Chứng từ | Trước | Sau |
|---|---|---|
| LNK 827 / 935 / 983 (mẫu hiện hành) | `20.850.000.00` / `0`; "Phòng TCKT" | Một dòng; "Phòng Tài chính – Kế toán" |
| LNK 1979, 12637 (Dự thảo, Xem văn bản `render?view=true`) | — | Một dòng; "Phòng Tài chính – Kế toán" |
| **Popup web "Xem mẫu in chứng từ"** LNK 1979 (biến thể có Ký hiệu) | — | Ảnh `DEV-LNK-1979-popup-xem-van-ban.png`: Đơn giá, Thành tiền một dòng, chân ký đầy đủ một dòng |
| PNK 37785 | `15.000.` / `000`; `37.500.000` / `.000` | `15.000.000`, `37.500.000.000` một dòng |
| PNK 29619 (Dự thảo) + **popup web** | `250.000.00` / `0` | `250.000.000` một dòng (`DEV-PNK-29619-popup-xem-van-ban.png`) |
| BBGN 21881, 38370 | `250.000.` / `000` | `250.000.000` một dòng |
| QĐ 820 | `1.500.0` / `00`; `20.850.000` / `.000` | Một dòng. Ô Tổng cộng SL in "1.500.000" rồi "Kg" xuống dòng (số không gãy) |
| BBĐC 23450 | — | Không gãy |
| BBĐC 1949 (dữ liệu test 333.333.323, 9 chữ số) | `333.333.` / `323` | Vẫn gãy chữ số cuối: vượt mức thiết kế 8 chữ số (10 triệu kg) |

LNK 11795 / 11806 trả 400 "Không tìm thấy chứng từ… không có quyền xem" do phân quyền dữ liệu của tài khoản test, không phải do mẫu.
