# F-bo-sung ae442e800 (nhập hàng) — T-269: thay đổi nghiệp vụ QLNH từ `cc8d6320a` → `ae442e800` (docs/business, 14/12/2026)

- **Phạm vi:** chỉ đọc. Không sửa code, docs/business, DB. Nguồn: `git -C docs/business diff cc8d6320a origin/main -- docs/nhap-hang modules/nhap-hang-du-tru-quoc-gia docs/ra-soat-toan-bo-md-quy-trinh-nhap-hang.md`. DEV Oracle chỉ SELECT.
- **Commit nhập hàng trong khoảng:** `fd64960b5` (vòng 81, SaCTM) và `8128a12f1` (vòng 82, SaCTM). Phần còn lại của 29 commit là QLCL, xuất hàng, test, không thuộc QLNH. `docs/nhap-hang` chỉ đổi do 2 commit này.
- **Số tệp:** `fd64960b5` chạm 13 tệp. `8128a12f1` chạm 16 tệp (15 md + `ra-soat-toan-bo-md-quy-trinh-nhap-hang.md`).
- **Viết tắt:** pnk = `phieu-nhap-kho.md`, lnk = `lenh-nhap-kho.md`, bkch = `bang-ke-can-hang.md`, bbdc, bbgn, klcvht, nhvk = `nhap-hang-vao-kho.md`, tbnh = `thong-bao-nhap-hang.md`, tong-quan = `0-thiet-ke-tong-quan.md`. Số dòng lấy theo `origin/main` `ae442e800` (đầu hunk diff). Chữ `[Unverified]` = chưa kiểm được.
- Phân loại dùng nhãn của `tong-hop-3-phan.md`: Đã khớp code · Chưa triển khai · Nguy cơ regression · Chờ BA · Chỉ đổi chữ.

## 1. Danh sách thay đổi nghiệp vụ mới (AC-1)

| # | Docs (tệp:dòng đầu hunk) | Thay đổi | Đối chiếu code / DEV | Phân loại |
|---|---|---|---|---|
| N1 | the-kho:88-89; the-kiem-ke:50-51; lnk:50-51; bkch:46-47; bcqk:57-58; bbdc:68-69; bbgn:59-60,140; klcvht:63; pnk:61; quy-uoc-ql-nk:170; phan-quyen-dieu-chuyen-noi-bo:5 (vòng 82 R01) | Cột *Vai trò* của dòng Chờ duyệt / Đã duyệt: bỏ cụm "phân quyền phê duyệt theo kho", đổi thành **người ký được giao, quyền thao tác do phân hệ Quản trị hệ thống cấp**. ĐCNB: "vai trò ký của điểm kho đi". | BE `DocSignPermission.java:52-75` đã xét theo người ký (xem A9). Tìm "phê duyệt theo kho" trong `code/` ra 0 dòng. | Chỉ đổi chữ. Không có việc mới. Gắn vào A7/A9 (cùng cách gọi). |
| N2 | tong-quan:569; lnk:85,98,102,108,111; bkch:61,76,85; bbdc:108,131,142; bbgn:87; klcvht:93; pnk:93,105,112,121,124,198; tbnh:33 (vòng 82 R02, thay vòng 25) | Nhánh **ĐCNB**: điểm kho, tên hàng và **trần số lượng** theo bảng *Điểm kho × Tên hàng × Số lượng* của **QĐ giao NV** (văn bản mở nhánh), **cả hai ca** (trong 1 Chi cục / giữa các Chi cục). Bỏ cách cũ "dòng *Đến* của QĐ điều chuyển; gốc QĐ giữa Chi cục thì dòng *Đến* theo điểm kho lấy ở văn bản mở nhánh". | DEV doc 401 lưới GOODS: `TRANSFER_QUOTA_QTY` (nhãn vẫn là "SL dòng Đến của QĐ điều chuyển"). SQL ưu tiên P1 = chứng từ có `DOC_NO` = số QĐ mở nhánh, P2 = lưới `WH_ASSIGN` (giao NV), P3 = lưới `INTERNAL_TRANSFER` loại dòng `TRANSFER_DIRECTION='DI'`. Nghĩa là: nếu nhánh mở bằng QĐ giao NV thì lấy `WH_ASSIGN` (khớp). Nếu nhánh vẫn mở bằng QĐ ĐCNB (cây cũ, A21) thì lấy dòng *Đến* (lệch). Các tệp khác (lọc Điểm kho của LNK/BKCH/BBĐC/BBGN/KLCVHT, `DOC_QTY` của BBĐC) chưa đọc: [Unverified]. | Nguy cơ regression. Phụ thuộc A21/D9 (cây ĐCNB). |
| N3 | nhvk:120,127-128 (vòng 82 R03) | Node đơn *Nhập hàng vào kho* trên cây **không mang badge gộp**. Trạng thái chỉ xem theo từng PNK ở cột *Trạng thái* (Vùng 1) và tab Tra cứu. Cột "Trạng thái" đổi tên thành "bản ghi serial (theo từng PNK)". Điều kiện *Đang nhập thì không cho Kết thúc* vẫn xét theo từng serial. | FE `import-tree-doc-nodes.ts:302` ghi "Badge gộp"; `serialReceiptNode` :304-316 gọi `serialReceiptBadge` :332-345 (Hoàn thành khi mọi phiếu chưa hủy đủ serial, ngược lại Đang nhập). Hiện còn badge gộp. | Chưa triển khai (đang chạy ngược docs). Việc mới, thuộc D8. |
| N4 | pnk:210 (vòng 82 R04) | Bản in PNK mẫu C20a-HD chỉ in **tên điểm kho** (vd *ĐK21.KV3*): bỏ mã đứng trước " - " của nhãn Danh mục kho, ở dòng *Bộ phận* và *Địa điểm*. Trước là nhãn `[Inference]`, nay là BA chốt. | Mẫu DEV `PNK-261211.docx` (`category-service/src/main/resources/doc-templates`, `DOC_TYPE.TEMPLATE_PATH` doc 401 = `mauin-pnk-261211/pnk-261211.docx`) chỉ có `${LOCATION_TRAIL}` ở dòng Địa điểm. Không thấy chuỗi "Bộ phận", "Mã QHNS", "C20a-HD". Prototype `Lap-phieu-nhap-kho/script.js` (fd64960b5) đã có `diemKhoIn` (regex bỏ mã). | Chưa triển khai. Gộp vào D11 (mẫu in C20a-HD). |
| N5 | pnk:210 + pnk:210-211 phần Tích lượng (vòng 82 T01) | Bản in Tích lượng kho sử dụng: **(kg)** thay vì (tấn). Thêm ghi chú đổi tấn → kg 08/12/2026. | `PNK-261211.docx` in sẵn chữ "kg" sau `${WH_USED_AREA}`. | Đã khớp code. Đóng A31 / Q7. |
| N6 | the-kho:181 (vòng 82 T02) | Ô cây *Danh mục kho* chỉ dùng ở **Lọc nâng cao**. Ở chi tiết Thẻ kho trường này **Readonly** theo phiếu nguồn (Thẻ kho không Thêm mới). | Chưa kiểm FE chi tiết Thẻ kho. | [Unverified]. Cần Tester/Dev xem màn. |
| N7 | nhvk:127-128 (ghi chú, cùng vòng 82 R03) | Điều kiện *Đang nhập thì không cho Kết thúc* giữ theo từng bản ghi serial. | A27: `DocExecutionStatusService.java:550-577`. Không đổi. | Đã khớp code (không đổi so với A27). |
| N8 | the-lo-hang:33 (fd64960b5, SaCTM xác nhận 14/12) | Ghi chú: prototype Thẻ lô ĐCNB chỉ in **một** tên Thủ kho từ dữ liệu mẫu, chưa nối Phân quyền kho. **Không cập nhật prototype**, quy tắc chỉ mô tả ở md. | A54: `LotCardKeeperResolver.java:58-85,102-107` vẫn cố ý không nối ",". Không đổi. | Không đổi nghiệp vụ. A54 giữ Nguy cơ regression. |
| N9 | the-lo-hang:48 (fd64960b5) | Sửa link tương đối `../danh-muc/` → `../../danh-muc/danh-muc-hang-dtqg.md`. | — | Chỉ đổi chữ. |
| N10 | `docs/ra-soat-toan-bo-md-quy-trinh-nhap-hang.md` (fd64960b5, 8128a12f1) | Thêm mục *Vòng 79* (R01-R13) và *Vòng 82* (R01-R04, T01-T02); đổi dòng "Còn mở [Unverified]" thành "đã được BA chốt ở vòng 79". Còn giao SA/DEV: V76 R10 và V77 R04. Thêm Q&A `ba-review-261214-1151-...vong-82...md` (bản rút gọn). | — | Nhật ký. Không đổi nghiệp vụ ngoài N1-N5. |
| N11 | `modules/.../Lap-thong-bao-nhap-hang/index.html:149-161`, `script.js:98-113,257-260,358,579,599-608`; `shared/thong-bao-nhap-hang-source.js:141,221` | **Prototype** thêm ô *Số hợp đồng* (combobox tra cứu) và *Ngày ký HĐ* (suy theo hợp đồng) vào Thông báo nhập hàng. Commit đến qua merge `2774a2f7e` / `01655420a` (13/12, cache-bust `hd-20261210`). | tbnh (`origin/main`) **không có chữ "hợp đồng"/"HĐ"**. DEV: query `DOC_TYPE_FIELD` với mã `TBNH`/`TBGH` ra 0 dòng. Không xác nhận được mã loại TB trên DEV: [Unverified]. | Docs chưa phản ánh. Chờ BA (câu B9). |
| N12 | `modules/.../shared/the-lo-hang-common.js:51-68` | **Prototype** Thẻ lô: tách cột *Ngăn/Lô* thành 2 cột *Ngăn*, *Lô*; đổi tiêu đề *Số QĐ* → *Số văn bản*. | the-lo-hang:24 (origin/main) vẫn ghi "Ngăn/Lô" một cột và "Số văn bản mở nhánh". | Docs lệch prototype. Chờ BA (câu B10). |

Ghi chú: các commit `e6c4c6d81`, `ccafa5a11`, `2774a2f7e` nằm trong khoảng chỉ vì thứ tự merge, đa số là cache-bust JS/HTML. Tôi chỉ đọc kỹ phần diff chạm nhập hàng (đã ghi N11, N12). Phần prototype xuất hàng/QLCL không rà.

## 2. Đánh dấu A / D / Q cũ bị ảnh hưởng (AC-2)

| Mục cũ (`tong-hop-3-phan.md`) | Trạng thái mới | Lý do |
|---|---|---|
| **Q6** (hình mẫu / docx C20a-HD) | **BA đã trả lời (phần hình mẫu)**. Còn thiếu: tệp docx gốc để dev dựng mẫu. | pnk:210 ghi "theo mẫu BA gửi 11/12/2026, bản in prototype đã khớp". 79 R07 đã chốt bỏ Nợ/Có, Địa chỉ cùng dòng với người giao (pnk:211). Vòng 82 R04 chốt thêm phần điểm kho. Nếu dev cần file gốc thì hỏi lại; docs không nói. |
| **Q7** (tích lượng tấn hay kg) | **Đóng (BA đã trả lời: kg)** | Vòng 82 T01 sửa bản in thành (kg). Khớp `PNK-261211.docx` và quy-uoc:36. |
| **Q8** (phiếu cũ có Nợ/Có) | **Vẫn mở** | pnk:92 chỉ ghi "Đã bỏ… không còn ô nhập, không in". Không nói dữ liệu cũ. DEV: có **446 PNK** (`STATUS=1`) còn giá trị `DEBIT_ACCOUNT` hoặc `CREDIT_ACCOUNT` trong `DOC_ATTR` (cùng 1227 PXK, 54 PHH, không liên quan). |
| **A31** (Tích lượng in tấn, Chờ BA) | **Đổi** → Đã khớp code | docs đã chốt kg (N5). |
| **A30 / D11** (mẫu in PNK C20a-HD) | **Giữ Chưa triển khai, thêm yêu cầu** | Thêm: Bộ phận và Địa điểm in tên điểm kho (N4). Mẫu DEV còn bản cũ. |
| **A33 / D12** (bỏ ô Nợ/Có) | Không đổi (Nguy cơ regression) | Gắn thêm số liệu 446 PNK ở Q8. |
| **B3** (`cau-hoi-BA-cho-QA-docs.md`) | **Đóng** (trùng Q7) | Cùng lý do Q7. |
| **A21 / D9 / Q3** (cây ĐCNB, QĐ giao NV mở nhánh) | **Đổi (thu hẹp)** | N2: nguồn điểm kho + trần SL ca nào cũng là bảng QĐ giao NV. Q3 (node Chi cục trong 1 Chi cục lấy theo gì; nhánh đang chạy có chuyển dữ liệu không) vẫn mở. |
| **A22 / D10 / Q4** (Số QĐ gốc cây) | Không đổi | Vòng 82 không nói gì đến Số QĐ. |
| **A27 / D8** (serial) | **Đổi** | Thêm N3: bỏ badge gộp ở node NHVK. |
| **A7 / A9** (QTK, người ký) | Chỉ ghi chú thêm | N1 đổi cách gọi, không đổi luật. |
| **D1-D8, D13-D46, Q1-Q5, Q9-Q29** | Không bị ảnh hưởng | Không có hunk chạm. |
| **Q13/Q16** v.v. | Không bị ảnh hưởng | — |

## 3. Việc dev mới đề xuất (chỉ ghi, chưa tạo task)

- **D47:** FE bỏ badge gộp của node NHVK (`import-tree-doc-nodes.ts:304-345`), giữ trạng thái theo từng PNK. Gộp D8. Ưu tiên TB.
- **D48:** ĐCNB: nguồn trần SL luôn là `WH_ASSIGN` của QĐ giao NV, cả ca 1 Chi cục. Sửa nhãn `TRANSFER_QUOTA_QTY` và SQL P3. Gộp D9. Ưu tiên Cao nếu nhánh đang chạy còn mở bằng QĐ ĐCNB.
- D11: thêm in tên điểm kho (N4).

## 4. Câu hỏi BA mới đề xuất (LEAD gộp; tôi KHÔNG sửa `cau-hoi-BA-cho-QA-docs.md`)

- **B9:** Thông báo nhập hàng có ô Số hợp đồng + Ngày ký HĐ không? (N11.)
- **B10:** Thẻ lô: Ngăn/Lô tách 2 cột và đổi *Số QĐ* → *Số văn bản* theo prototype, hay giữ như md? (N12.)
- **B11:** Q8 mở: phiếu cũ còn Nợ/Có thì Xem / In / báo cáo thế nào? DEV có 446 PNK. (Bổ sung số liệu cho Q8.)

## 5. Giới hạn

- Chưa rà prototype xuất hàng, QLCL. Chưa chạy thử trên DEV (chỉ SELECT). SIT không dùng.
- Chưa mở màn chi tiết Thẻ kho (N6).
- Số hunk của `8128a12f1` chưa đếm từng hunk. Số tệp lấy từ `git show --stat`.
- Tranh luận "va chạm update-nhap-hang-261210-pnk-dcnb-don-gia(.sql/-ROLLBACK.sql)" (LINHDT102) nằm ngoài phạm vi T-269. Tôi chưa trả lời, vì T-269 cấm sửa code/DB. N2 ở trên là căn cứ nếu cần: SQL `TRANSFER_QUOTA_QTY` đã có nhánh `WH_ASSIGN`.
- AC-5: không sửa code, docs/business, DB. Chỉ ghi tệp này.

## 6. Trích dẫn bắt buộc cho Q6, Q7, Q8

- **Q6:** pnk:210 (ae442e800): "Đầu mẫu (theo mẫu BA gửi 11/12/2026, bản in prototype đã khớp)…; mẫu C20a-HD chỉ in tên điểm kho… — BA chốt vòng 82 R04". Mẫu DEV PNK-261211.docx chưa có Bộ phận / Mã QHNS / C20a-HD [Inference: chưa dựng lại mẫu].
- **Q7:** diff 8128a12f1 pnk:210: "dòng *Tích lượng kho sử dụng* (tấn)." → "(kg)." (vòng 82 T01).
- **Q8:** pnk:92: "**Đã bỏ** khỏi Phiếu nhập kho (BA chốt 11/12/2026…): không còn ô nhập, không in." Không nói dữ liệu cũ.
