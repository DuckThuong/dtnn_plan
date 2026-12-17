# T-444 — D53 E2E web DEV, bản TRƯỚC sửa — 17/12/2026 (15:13–15:18)

**Kết luận: KHÔNG ĐẠT.** BKCH nhánh ĐCNB không lấy Số QĐ / Ngày ký QĐ theo gốc cây khi nhánh có văn bản khác gốc.

Môi trường: `http://10.15.24.72:8095`, trước khi chạy script Số QĐ của T-442. Chỉ mở ⊕ và đọc form, KHÔNG Lưu; request ghi bị chặn (`BLOCKED []` ở mọi lần chạy, tức không có request ghi nào phát ra).
Luật: `bang-ke-can-hang.md:68-69`, `0-thiet-ke-tong-quan.md:559, 566`.

## Form lập mới (bấm ⊕ trên cây)

| Ca | Cây gốc / nhánh | Phải là (gốc cây) | Form tự điền | Kết luận |
|---|---|---|---|---|
| 1. LT trong 1 Chi cục, có QĐ giao NV | 36097 / `36097:6` | 1524/QĐ-CC-HN (QĐ ĐCNB Chi cục), 02/12/2026 | **1525/QĐ-CC-HN** (QĐ giao NV), 02/12/2026 | KHÔNG ĐẠT |
| 2a. Muối giữa các Chi cục, có QĐ ĐCNB Chi cục + QĐ giao NV 841 | 18673 / `18673:6` | F1-261116-muoi-dcnb-CUC/QĐ-CDTKV1 (QĐ Cục), 16/11/2026 | **893/QĐ-CC-HN** (QĐ ĐCNB Chi cục), **18/11/2026** | KHÔNG ĐẠT |
| 2b. Muối giữa các Chi cục, không có QĐ giao NV | 35486 / `35486:90070` | 08/QĐ-DTNN (QĐ Cục), 30/11/2026 | **03/QĐ-CC-KV2** (QĐ ĐCNB Chi cục), **04/12/2026** | KHÔNG ĐẠT |
| 3. Vật tư | 35672 / `35672:6` | — | Cây Vật tư không có node Bảng kê cân hàng; DB có 0 BKCH thuộc `NHAP_VT_DCNB` | KHÔNG ÁP DỤNG |

- Ca 1: hai QĐ cùng ngày 02/12 nên giá trị Ngày ký không phân biệt được. Request `field-options/batch` của ô Ngày ký gửi `DECISION_NO=1525/QĐ-CC-HN`, tức ngày lấy theo QĐ giao NV. DEV không có nhánh trong 1 Chi cục nào có BKCH mà hai ngày khác nhau.
- Đối chứng ca 3 bằng ⊕ Phiếu nhập kho (không thuộc D53): form điền **1511/QĐ-CC-HN** (QĐ giao NV), 02/12/2026; gốc cây là 18/QĐ-DTNN, 01/12/2026. Cùng kiểu lệch, thuộc D56.
- Chưa bấm được: nhánh trong 1 Chi cục chỉ có QĐ ĐCNB (gốc = văn bản của nhánh). 38044 chưa Bắt đầu, 29943 và 28390 đã Hoàn thành nên không có ⊕. Dữ liệu đã lưu của ca này đúng gốc (bảng dưới).

## BKCH đã lưu

Mở trên web: 36350 → 1525/QĐ-CC-HN, 02/12/2026 (gốc 1524) · 23300 → 952/QĐ-CC-HN, 20/11/2026 (gốc 109/QĐ-CUC-TEST, 19/11/2026) · 37125 → 03/QĐ-CC-KV2, 04/12/2026 (gốc 08/QĐ-DTNN, 30/11/2026). Cả ba lệch.

SELECT toàn bộ BKCH `METHOD='NHAP_DCNB'`, `STATUS=1` có `BRANCH_KEY` (63 bản; 1 bản khác không có mã nhánh):

| Gốc cây | Số QĐ đang lưu là | Số bản | Đúng gốc | Ngày lệch |
|---|---|---|---|---|
| QĐ Cục (giữa các Chi cục) | QĐ ĐCNB Chi cục | 50 | 0 | 2 |
| QĐ Cục | QĐ giao NV | 2 | 0 | 0 |
| QĐ ĐCNB Chi cục (trong 1 Chi cục) | QĐ giao NV | 7 | 0 | 0 |
| QĐ ĐCNB Chi cục | QĐ ĐCNB Chi cục | 4 | 4 | 0 |

Đúng 4/63. Số bản lệch ngày thấp vì dữ liệu thử thường đặt hai QĐ cùng ngày.

## Nguyên nhân (đọc mã + cấu hình, cho T-442)

- FE `import-tree-branch-nodes.ts:305-309` (`assignDecisionNo`): chọn QĐ giao NV trong `decisions` trước, rồi tới văn bản của nhánh; không có vế gốc cây.
- DB ô 32677 (`BKCH.DECISION_NO`): `SOURCE_REF` không có kind `QĐ điều chuyển giữa các Chi cục`. Danh sách trả về ở 2b chỉ có 4 QĐ cấp Chi cục KV2, không có 08/QĐ-DTNN. [Suy luận] Chỉ sửa FE mà chưa chạy script thì ca giữa các Chi cục vẫn hỏng, vì số QĐ Cục nằm ngoài nguồn của ô.
- DB ô 32679 (Ngày ký) lấy ngày theo `:DECISION_NO` nên sẽ theo Số QĐ, không cần sửa riêng.
- QĐ Cục của 18673 và 35486 đều có trong `V_NH_LOCATION_SOURCE` (1 dòng mỗi QĐ), nên điều kiện `EXISTS` của 32677 không loại chúng.

## Điểm LEAD cần chốt cho T-442

Điều kiện B.3 chỉ nói nhánh có chứng từ gắn **QĐ giao NV** thì giữ số cũ. Số liệu DEV cho thấy ca phổ biến hơn lại không được nhắc: nhánh giữa các Chi cục có chứng từ gắn **QĐ ĐCNB Chi cục** (50/52 BKCH). Ví dụ `35486:90070` (1 BKCH) và `18673:6` (8 chứng từ) đều không có chứng từ nào gắn QĐ giao NV. Đọc đúng chữ B.3 thì chứng từ mới ở hai nhánh này chuyển sang QĐ Cục, lẫn với chứng từ cũ gắn QĐ Chi cục.
## Kiểm lại sau sửa

Chạy lại đúng 3 ca 36097, 18673, 35486. Lưu ý điều kiện B.3 của `plans/T-442/dieu-kien-LEAD.md`: nhánh đã có chứng từ gắn QĐ giao NV thì giữ số cũ, nên 36097 (BKCH 36350 gắn 1525) sau sửa có thể vẫn ra 1525 và không phải lỗi. Cần thêm một nhánh trong 1 Chi cục chưa có chứng từ.

Tệp: `cay-bkch.cjs`, `xem-bkch.cjs`, `log-*.txt`, ảnh ở `out/`. Không tạo dữ liệu, không sửa mã.
