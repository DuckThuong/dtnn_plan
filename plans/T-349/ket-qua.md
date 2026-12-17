# T-349 (PM-2540 Phần B) — Kết quả E2E local (15/12/2026 17:40–18:05)

Môi trường: FE `:4400` + config-engine `:8104` + bpm-service `:8086` chạy local, DB DEV, SSO thật, tài khoản `luong_chicuc3` (CC-KV3). Cây gốc Cục: 391/QĐ-CDTNN (id 37875, Lương thực / Nhập khác).
Ca dựng: QĐ cũ **20/QĐ-CC-KV3** (id 37878, Đã duyệt, có LNK/BKCH/PNK/BKPN/TBNH) → QĐ thay thế **27/QĐ-CC-KV3** (id 38178) lập qua BE với header `X-Doc-Screen: DOCUMENT_MANAGEMENT`, ô Văn bản bị thay thế = 20/QĐ-CC-KV3, gửi duyệt EXTERNAL + PDF đã ký → Đã duyệt. Dữ liệu tạo: `tao-moi.tsv`.

**Không sửa code BE/FE** (hành vi đã đúng) ⇒ không có unit test mới; không có module nào đổi.

| Ý | Kết quả đọc được | Kết luận |
|---|---|---|
| QĐ cũ giữ Đã duyệt + đánh dấu đã bị thay thế | GET 37878: `approvalStatus=DaDuyet`, `superseded=true`; `V_QDNH_INFO.REPLACED=1`. Cây: nhãn "Đã thay thế" | ĐẠT |
| Node cũ chỉ đọc | Mở node 20/QĐ-CC-KV3 từ cây: `mode=view`, 0 ô nhập sửa được, không có Lưu/Gửi duyệt (`ui-A2-node-cu-chi-doc.png`) | ĐẠT |
| Kể cả sau F5 | Mở từ danh sách bằng QĐ cũ và bằng QĐ mới, rồi F5: cây giữ nguyên thứ tự/nhãn (`ui-A1`, `ui-A3`) | ĐẠT |
| Chứng từ sau lấy theo QĐ mới | ⊕ Lệnh nhập kho: ô "Số QĐ giao NV nhập hàng" tự điền **27/QĐ-CC-KV3**; các chứng từ cũ (LNK/0015, BKCH/0002, PNK/0015, BKPN/0002, TB-01/20) đi theo nhánh QĐ mới (`ui-B1-lnk-moi.png`) | ĐẠT |
| QĐ cũ không còn chọn ở Số văn bản căn cứ | field-options QDNH.DECISION_NO (QĐ nhập kho Chi cục, KV3, LT, Nhập khác) → chỉ `["27/QĐ-CC-KV3"]`, không có 20 | ĐẠT |
| QĐ thứ 2 cùng căn cứ KHÔNG chọn thay thế (DT-1) | POST create → 400 "Đã có văn bản 20/QĐ-CC-KV3 còn hiệu lực cùng Loại văn bản, Số văn bản căn cứ và Đơn vị ban hành - chọn ô Văn bản bị thay thế…" | ĐẠT (chặn lưu) |
| Bản thay thế Dự thảo lưu được (DT-2) | POST create 27/QĐ-CC-KV3 có REPLACED_DOC_NO → 200 (DuThao) | ĐẠT |

## Lệch / chưa kiểm
1. **Thứ tự node**: AC ghi "node mới nằm sau node cũ". Thực tế cây hiện **node Chi cục = QĐ mới (27)** ở trên, **node QĐ cũ (20, "Đã thay thế") là bước 1 ngay bên dưới**. Khớp `0-thiet-ke-tong-quan.md:500` ("node chỉ đọc đứng trên cùng dưới node Chi cục… văn bản hiện hành vẫn ở chính node Chi cục"), không khớp chữ "sau". Cần BA xác nhận — xem `cau-hoi-ba.md`.
2. **Nhánh QĐ cũ đã Kết thúc**: chưa dựng. Kết thúc là thao tác không hoàn tác trên dữ liệu cây TEST1_ của bạn; chỉ đọc được `finish-execution/check` (báo "Kết thúc ở chính QĐ 27/QĐ-CC-KV3, không Kết thúc ở QĐ sinh nhánh").
3. **LNK "Số QĐ giao NV nhập hàng"**: danh sách (field-options DECISION_NO của LNK) **vẫn có 20/QĐ-CC-KV3** (QĐ đã thay) — SQL nguồn không loại `REPLACED`. Docs nói QĐ đã thay "không còn chọn được làm căn cứ" — chưa rõ có áp cho ô này; ghi vào câu hỏi BA, chưa sửa.
4. Ca 07/QĐ-CC-KV1 (SIT): không mở được SIT (Oracle SIT NJS-510), không suy ra được từ DEV.
