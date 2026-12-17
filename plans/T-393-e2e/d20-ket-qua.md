# T-425 — D20 E2E (AC-1): cảnh báo Loại kiểm kê ↔ Số văn bản căn cứ (QDNH, QĐ kiểm kê Chi cục) — 17/12/2026

## Môi trường
- FE `ng serve dtnn` :4400 (commit 42ae2ef9 có trong nhánh) + BE config-engine local :8104 (commit 487a66c15 có trong nhánh) → DB DEV. Harness `dev.cjs` (`CE_LOCAL=http://localhost:8104`, ALLOW_WRITE=1), tài khoản `luong_chicuc2` (CB Chi cục KV II). Mật khẩu/token không ghi vào bằng chứng.
- Đường mở: Sidebar **Căn cứ quản lý hàng** → **Thêm mới** (màn QLVB `/document-management/create`) → Nhập hàng / Muối / Nhập chênh lệch kiểm kê (Loại văn bản tự là "QĐ kiểm kê định kỳ/đột xuất", Cấp Chi Cục, Đơn vị = Chi cục KV II) → Ngày ban hành 17/12/2026, Trích yếu, Loại kiểm kê, (Số văn bản căn cứ), 1 dòng lưới Chi tiết (điểm kho ĐK3.KV2, Muối ăn — bắt buộc ≥ 1 dòng) → nút **Lưu**.
- Kịch bản: `run/d20-case.cjs` (ca 1–3), `run/d20-case4-edit.cjs` (ca 4). Log thô: `run/d20-ca*-raw.txt`. Ảnh: `d20-anh/ca<N>-{1-form,2-sau-luu,3-cuoi}.png`. Chứng từ tạo mới: `d20-tao-moi.tsv`.

## Luật DEV đã SELECT (MCP oracle, chỉ đọc) — `DOC_FIELD_RULE`, trường `DOC_TYPE_FIELD_ID=21121` (`DECISION_NO` = "Số văn bản căn cứ"), STATUS=1, SEVERITY=WARN
| Luật | RULE_KIND | APPLY_WHEN | Câu cảnh báo (MSG_KEY) |
|---|---|---|---|
| 14256 | REQUIRED | `DECISION_KIND = 'QĐ kiểm kê định kỳ/đột xuất' AND STOCKTAKE_KIND = 'DotXuat'` | Loại kiểm kê là Đột xuất nhưng chưa có Số văn bản căn cứ (Quyết định kiểm kê từ Cục). Bạn vẫn có thể lưu. |
| 14257 | MAX_LEN 0 | `DECISION_KIND = 'QĐ kiểm kê định kỳ/đột xuất' AND STOCKTAKE_KIND = 'DinhKy'` | Loại kiểm kê là Định kỳ nhưng đã có Số văn bản căn cứ (Quyết định kiểm kê từ Cục). Bạn vẫn có thể lưu. |

## Kết quả 4 ca
| Ca | Loại KK | Căn cứ | Cảnh báo (DOM toast `.p-toast-message`) | Lưu | `warning` trong response | Kết luận |
|---|---|---|---|---|---|---|
| 1 | Đột xuất | TRỐNG | CÓ — đúng câu luật 14256, 1 toast | `POST business-minutes/create` **200**, id **38242** (16/QĐ-CC-KV2), toast "Lưu chứng từ thành công." | có, đúng câu 14256 | **ĐẠT** |
| 2 | Định kỳ | 394/QĐ-CDTNN | CÓ — đúng câu luật 14257, 1 toast | `create` **200**, id **38243** (17/QĐ-CC-KV2), toast thành công | có, đúng câu 14257 | **ĐẠT** |
| 3 | Định kỳ | TRỐNG | KHÔNG (chỉ toast "Lưu chứng từ thành công.") | `create` **200**, id **38245** (18/QĐ-CC-KV2) | không có trường `warning` | **ĐẠT** |
| 4 | Đột xuất | 394/QĐ-CDTNN | KHÔNG (chỉ toast thành công) | `PUT business-minutes/update` **200**, id 38243 (xem ghi chú) | không có trường `warning` | **ĐẠT** (đường SỬA, không phải tạo mới) |

- Cảnh báo **hiện 1 lần** ở ca 1 và 2: mỗi lần lấy mẫu DOM (4 mốc, cách 1,5 s) chỉ có tối đa MỘT toast cảnh báo; không có popup/dialog xác nhận trước khi lưu. Ảnh `ca2-2-sau-luu.png` (cùng mẫu ở ca 1) chụp toast cảnh báo khi spinner "Đang xử lý…" còn hiện, tức toast lên TRƯỚC khi response lưu về ⇒ [Inference] đó là cảnh báo do FE tự đánh giá luật WARN; response lưu vẫn có `warning` nhưng FE không bật thêm toast thứ hai (khớp commit 42ae2ef9 "không lặp câu FE đã báo"). Tôi không đọc mã FE để xác nhận cơ chế.
- Cảnh báo không chặn lưu: cả 2 ca lệch đều 200 + có id; chứng từ ở trạng thái DuThao.

## Ghi chú / lệch kế hoạch (cần trưởng nhóm biết)
1. **Ca 4 làm bằng đường SỬA, không tạo mới.** Khoá chống trùng của BE (cùng Loại văn bản + Số văn bản căn cứ + Đơn vị ban hành, chứng từ còn hiệu lực) chặn tạo mới: lần thử tạo mới ca 4 với căn cứ 392/QĐ-CDTNN trả **400** "Đã có văn bản 13/QĐ-CC-KV2 còn hiệu lực cùng Loại văn bản, Số văn bản căn cứ và Đơn vị ban hành…" (log `run/d20-ca4-raw.txt`); Chi cục KV3 chỉ có căn cứ 395 và QĐ đó đã "kết thúc nhập hàng" ⇒ 400 (`run/d20-ca4b-raw.txt`). KV2 chỉ có 2 căn cứ chọn được (392, 394): 392 đã bị QĐ 13 (đã duyệt, dữ liệu có sẵn, không đụng) khoá, 394 dùng cho ca 2. Nên ca 4: mở QĐ 38243 (ca 2) → Chỉnh sửa → đổi Loại kiểm kê Định kỳ→Đột xuất (căn cứ 394 giữ nguyên) → Lưu ⇒ không cảnh báo, 200. **QĐ 38243 hiện là Đột xuất + căn cứ 394.** Chi tiết `run/d20-ca4-edit-raw.txt`, ảnh `ca4-*.png`.
2. Ca 4 mở chi tiết bằng URL `/document-management/38243` sau khi vào menu Căn cứ quản lý hàng (tìm số 17/QĐ-CC-KV2 trong danh sách không thấy ở trang đầu) — chưa đúng "mở hoàn toàn qua menu" ở bước mở chi tiết.
3. **Chứng từ phát sinh ngoài kế hoạch**: id **38247** (19/QĐ-CC-KV2, Loại hàng Lương thực, Đột xuất, trống căn cứ) — lần thử tạo mới ca 4 với Lương thực: ô căn cứ không chọn được mà kịch bản vẫn bấm Lưu (lỗi kịch bản của tôi). Kết quả vẫn nhất quán ca 1: warning đúng câu 14256, 200. Đã ghi vào tsv.
4. Quan sát phụ [chỉ từ ảnh ca Đột xuất]: ô "Số văn bản căn cứ" hiện dấu `*` (bắt buộc) khi Loại kiểm kê = Đột xuất dù luật là WARN (FE đánh dấu theo REQUIRED, không theo SEVERITY) — không chặn lưu; chưa kiểm hiển thị cho ca khác. Ngoài phạm vi AC-1, chỉ báo để BA/SA cân nhắc.
5. Cả 4 chứng từ (38242, 38243, 38245, 38247) là dữ liệu test do tôi tạo trên DEV, trạng thái DuThao (có nút Xóa); chưa xoá, chờ trưởng nhóm quyết.
6. Tôi bật FE :4400 và BE :8104 (log `run/ce-be.log`, `run/fe.log`) vì lúc nhận việc cả hai đang tắt; việc con B (D7) cùng thư mục có thể đang dùng — nên chưa tắt.
