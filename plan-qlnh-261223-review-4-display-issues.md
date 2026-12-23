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

## Chờ anh / BA chốt

- **Issue 1:** hướng A (quy đổi Tấn → kg ở job đồng bộ) hay B (hiện ĐVT theo hợp đồng). Cần BA.
- **Issue 2:** hướng A (không tự điền ô LABEL rỗng sau khi trình) hay B (Xem văn bản bản Dự thảo / Từ chối dựng theo form).
- **Issue 4:** cách (1) `signatureRows` hay (2) sửa mẫu, và có đổi tên bước BPMN `LNK_k2` không.
