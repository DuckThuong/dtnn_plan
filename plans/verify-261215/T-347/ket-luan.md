# T-347 · PM-2543 phần B — hồi quy cột Ghi chú dòng hàng (LINE_NOTE) ở chứng từ khác

Chỉ kiểm, không sửa mã. Ngày 15/12/2026. Môi trường: FE local :4400 → config-engine local :8104 → DB DEV. Chỉ GET.

## 1. Chứng từ có LINE_NOTE trong lưới (DEV, `DOC_TYPE_FIELD.FIELD_KEY='LINE_NOTE'`, STATUS=1)

| Chứng từ | Lưới | DOC_TYPE_FIELD_ID | Cập nhật cuối | DOC_GRID_ATTR LINE_NOTE (ô / có giá trị) |
|---|---|---|---|---|
| BBGN | GOODS | 27715 | 08/12 `bbgn-bang-hang-261208` | 202 / 153 |
| BBGN_X | GOODS | 33217 | 17/11 `xh-fix-261117` | 433 / 288 |
| LNK | GOODS | 32262 | 15/11 `admin_dtnn` | 876 / 447 |
| BBLM | SAMPLES | 23162 | 07/10 `thuong_test` | 1 / 0 |
| BBKTKHO | CRITERIA | 21765 | 06/10 `admin_dtnn` | 0 / 0 (16 chứng từ, lưới chưa có dòng) |

`DOC_FIELD_KEY.LINE_NOTE`: STORAGE=ATTR, STRING, STATUS=1.

## 2. Kết quả hồi quy trên DEV (`hoi-quy-line-note.cjs`, kết quả `ket-qua-hoi-quy.json`)

Gọi `GET /config-engine/api/business-minutes/render?code=<mã>&id=<id>` và `GET .../business-minutes/<id>`, so với DB.

| Chứng từ | id | HTTP | `grids[].cols` có LINE_NOTE | rows[0].LINE_NOTE (render) | gridAttrs[0].LINE_NOTE (detail) | DB | Kết quả |
|---|---|---|---|---|---|---|---|
| BBGN | 21717 | 200/200 | có | `[QA-AUTO-VT-KH] ghi chú` | giống | giống | ĐẠT |
| BBGN_X | 36960 | 200/200 | có | `[QA1201] Ghi chú` | giống | giống | ĐẠT |
| LNK | 37569 | 200/200 | có | `LanVT14_Ghi_chu_221.2` | giống | giống | ĐẠT |
| BBLM | 363 | 200/200 | có | không có khoá (ô DB NULL) | không có khoá | NULL | ĐẠT |
| BBKTKHO | 5475 | 200/200 | có | rows rỗng (chưa có dòng) | rỗng | không có | ĐẠT |

Không có chứng từ nào mất LINE_NOTE khi giá trị đã lưu trong DB.

## 3. Nguyên nhân gốc (đường đi của LINE_NOTE — hoàn toàn theo cấu hình, không có mã riêng)

- `grep LINE_NOTE` trong `code/backend` main: không có xử lý nào theo tên khoá (chỉ có trong script cấu hình 261207 và test `TemplateRenderQa`). Không có chỗ nào BE lọc/loại cột này.
- Ghi: `DocGridAttrServiceImpl.saveRows` (`DocGridAttrServiceImpl.java:107-140`) lưu MỌI khoá FE gửi lên trong từng dòng.
- Đọc: `DocGridAttrServiceImpl.getGridAttrs` (`:38-49`) trả mọi ô đã lưu; `DocFormRenderService.toGridDto` (`DocFormRenderService.java:857,879`) gán `.rows(gridAttrs[gridKey])` nguyên văn, không lọc theo cột.
- Cột hiện ra ở FE và FE gửi ô nào lên là do `DOC_TYPE_FIELD(DOC_TYPE_ID, GRID_KEY, FIELD_KEY='LINE_NOTE', STATUS=1)` của chứng từ đó. Thiếu dòng cấu hình (hoặc STATUS=0) trên một môi trường ⇒ FE không vẽ cột, không gửi ô ⇒ không có ô nào để BE lưu hay trả ra. Đây là cùng cơ chế với PM-2543 (LNK `grids[GOODS].rows` không có LINE_NOTE trên SIT, trong khi DEV có ID 32262).
- Dòng cấu hình LINE_NOTE của LNK (32262) và BBGN_X (33217) không có script nào trong `docs/database` hay `code/backend/**/db` tạo ra (tạo qua màn quản trị `admin_dtnn` / script `xh-fix-261117`). `docs/database/data-261208-bbgn-bang-hang-hoa.sql` chỉ ĐỔI THỨ TỰ dòng LINE_NOTE của BBGN đã có, không tạo. Vì vậy SIT có thể lệch DEV ở các ID này; đây là rủi ro chung cho cả 5 chứng từ, không riêng LNK.

## 4. Đối chiếu SIT — CHƯA LÀM ĐƯỢC

MCP oracle-sit (10.0.1.111:1521) timeout 20 giây ở cả 4 lần thử (describe/query), `Test-NetConnection 10.0.1.111 -Port 1521` = `TcpTestSucceeded False`: máy này không tới được DB SIT (chưa có VPN/đường mạng). Web SIT cần mật khẩu SSO mà `bi-mat.env` chưa có (chỉ có tên tài khoản). Khi tới được SIT, chạy 2 câu chỉ đọc sau rồi so với bảng mục 1:

```sql
-- (a) cấu hình cột
SELECT t.DOC_TYPE_CODE, f.GRID_KEY, f.DOC_TYPE_FIELD_ID, f.STATUS, f.SORT_ORDER, f.LABEL
  FROM DOC_TYPE_FIELD f JOIN DOC_TYPE t ON t.DOC_TYPE_ID = f.DOC_TYPE_ID
 WHERE f.FIELD_KEY = 'LINE_NOTE' ORDER BY 1;
-- (b) dữ liệu đã lưu
SELECT h.DOC_TYPE_CODE, a.GRID_KEY, COUNT(*) CELLS, SUM(CASE WHEN a."VALUE" IS NOT NULL THEN 1 ELSE 0 END) CO_GIA_TRI
  FROM DOC_GRID_ATTR a JOIN DOC_HEADER h ON h.DOC_HEADER_ID = a.DOC_HEADER_ID
 WHERE a.FIELD_KEY = 'LINE_NOTE' GROUP BY h.DOC_TYPE_CODE, a.GRID_KEY ORDER BY 1;
```

Cách đọc: chứng từ nào ở (a) có dòng STATUS=1 mà (b) có ô có giá trị thì cơ chế chạy; chứng từ nào thiếu ở (a) (như LNK trên SIT theo mô tả PM-2543) thì cùng nguyên nhân cấu hình; chứng từ có ở (a) nhưng (b) chỉ toàn NULL thì lỗi nằm ở FE/lúc lưu, cần tái hiện.
