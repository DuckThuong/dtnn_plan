# LK-261223: kết quả E2E local, phần Lưu kho (23/12/2026)

**Môi trường:** FE local :4400 và inventory local :8103 (tiến trình khởi động 09:23 ngày 23/12, HEAD `d5691260b` đã gồm `e5fbcf7c6`, `39ab68af1`, `581757aa9`). Dữ liệu và luồng duyệt dùng DEV. Harness: `%LOCALAPPDATA%\Temp\dtnn-jira\e2e1223.cjs`.
**Nhật ký gốc:** `run/*.out.txt`. **Ảnh:** `anh/`.
**Đếm `INV_LOCAL hits`:** chỉ đếm request của trang đi qua route. Lời gọi `api()` trong kịch bản đi thẳng `http://localhost:8103`, nên không nằm trong số đếm này.

| Việc | Kết quả |
|---|---|
| 1. D60: Thủ kho Thẻ lô hàng dừng ở Điểm kho | **KHÔNG CHẠY ĐƯỢC** (DEV thiếu dữ liệu khớp, không do code D60) |
| 2. QHNS-SO: In sổ lấy Mã QHNS của phiếu mới nhất có giá trị | **ĐẠT** |
| 3. V99/V100: thẻ Dự thảo / Chờ duyệt nhìn thấy theo luật | **ĐẠT** (Thẻ kiểm kê, 5 tài khoản) |

---

## 1. D60 (`e5fbcf7c6`): KHÔNG CHẠY ĐƯỢC

**Kỳ vọng tính bằng SELECT** (đúng điều kiện của `LotCardDetailRepository.KEEPER_GRANTS`, vai `KEEPER`). Chuỗi kho của lô 1483 là 1483 Lô → 1482 Ngăn → 16 Nhà kho → 997 Kho → 9 Điểm kho DK-HN-01 → 6 Chi cục CC-HN → 5 Cục.

```sql
SELECT DISTINCT NVL(TRIM(u.FULL_NAME),u.USERNAME) FROM SYNC_USER u
JOIN SYNC_POSITION p ON p.POSITION_ID=u.POSITION_ID
JOIN WAREHOUSE_PERMISSION wp ON wp.USER_ID=u.KEYCLOAK_ID AND wp.STATUS=1 AND wp.CAN_VIEW=1
WHERE p.SIGN_ROLE='KEEPER' AND p.STATUS=1 AND u.STATUS=1 AND wp.WAREHOUSE_ID IN (1483,1482,16,997,9[,6]);
```

| Phạm vi | Số tên |
|---|---|
| Tới Chi cục (luật cũ, có nút 6) | **52**: khớp con số "trước khi sửa ra 52 tên" |
| Tới Điểm kho (luật D60) | **38** |
| Chỉ được gán ở nút Chi cục 6 (phải bị loại) | 14: AB27V1T2 TEST8 thukho, Hiep Bui, QA R2 LTB Thu kho, QA20VTE thukho, QA20VTE thukho6, QA9 Thủ kho Đông Anh, T123 Khác, T200 Thủ kho, Test8 Lập, Test9 Lập, Thủ kho T, XH1118VTE thukho, XH1118VTE thukho6, test.thukho |

**Vì sao không so được trên màn hình:** màn Thẻ lô hàng (admin_dtnn, Muối trắng, lô 1483, bỏ trống Từ ngày) trả **0 lô**. Ảnh: `anh/d60-the-lo-hang.png`, `run/d60.out.txt`. Gọi thẳng `lot-card/search` không lọc ngày và kho cũng ra: Lương thực (77) = 0, Muối (79) = 0, Vật tư (33) = 53 (`run/d60b.out.txt`).

- **Nguyên nhân (đã kiểm DB):** câu `FULL_STOCK` lọc `UPPER(COALESCE(GOODS_CATEGORY_CODE, GOODS_CLASS)) = GOODS_CATEGORY.CATEGORY_CODE`.
  - DEV đã seed lại `GOODS_CATEGORY` ngày 16/12 (`song-xuan-seed-danh-muc-hang-261216`), nên mã nay là `01` (Lương thực) / `04` (Muối).
  - Toàn bộ 251 BB nhập đầy kho `BBNDK_CL` Đã duyệt trên DEV vẫn mang mã `LT` (146), `MUOI` (104), `VT` (1), kể cả bản mới nhất id 38262.
  - Vì vậy không còn thẻ lô Lương thực hay Muối nào hiện ra, ở mọi lô, không riêng lô 1483.
- **Chỗ nghi vấn (KHÔNG sửa):** `inventory-service/.../repository/LotCardRepository.java:54` (`WHERE UPPER(COALESCE(c.CATEGORY_CODE, c.GOODS_CLASS)) = :categoryCode`) và `LotCardServiceImpl.java:87-88` (truyền `category.getCategoryCode()`).
  - Cần BA/lead chốt: map mã cũ sang mã mới, hay sửa dữ liệu, hay sửa chỗ ghi `GOODS_CATEGORY_CODE` trên BB.
  - D60 chỉ E2E lại được sau khi chốt việc này.
- **Bằng chứng còn lại:** đọc diff `e5fbcf7c6`. `chainToSite` dừng ở `SITE`, gặp `BRANCH`/`DEPT` thì dừng trước. Unit test `LotCardTest` do commit cập nhật, lần này tôi không chạy lại.
- **INV_LOCAL hits** (run d60): 4, gồm `GET /api/lot-card/location-scope` và 3 lần `POST /api/lot-card/search`. **BLOCKED** `[]`.

## 2. QHNS-SO (`39ab68af1`): ĐẠT

**Dữ liệu (SELECT):** Lô 02-1 (`WAREHOUSE_ID` 35, Điểm kho Phúc Lý, CC-HN) × đơn giá 10.000. Có 4 thẻ kho Đã duyệt:

| Thẻ | Phiếu | Ngày nhập/xuất | Mã QHNS trên phiếu (`DOC_ATTR.BUDGET_REL_CODE`) |
|---|---|---|---|
| 930 | PNK/1925/2026/CC-HN | 18/11 | *(trống)* |
| 952 | PNK/1993/2026/CC-HN/KTBQ | 19/11 | `test` |
| 2928 | PXK/2783/2026/CC-HN | 12/12 | `1135400` |
| 2929 | PXK/2784/2026/CC-HN | 12/12 | `1135400` |

**Chạy qua giao diện:** admin_dtnn, menu Lưu kho > Sổ kho/Thẻ kho > In sổ, chọn Lô 02-1 và đơn giá 10.000. Đọc vùng in HTML `.bin-card-sheet`, vì In sổ dùng `window.print`, không sinh PDF.

| Ca | Khoảng in | Các dòng sổ | Mong đợi | Màn hình | API `bin-card/book` |
|---|---|---|---|---|---|
| C1 | 18/11–18/11 | PNK/1925 | trống | `Mã QHNS: ................` | `budgetRelCode` không có |
| C2 | 18/11–19/11 | PNK/1925, PNK/1993 | `test` | `Mã QHNS: test` | `"test"` |
| C3 | 01/11–23/12 | 2 PNK + 2 PXK | `1135400` (PXK 12/12) | `Mã QHNS: 1135400` | `"1135400"` |
| C4 | 01/12–23/12 | 2 PXK | `1135400` | `Mã QHNS: 1135400` | `"1135400"` |

- Ca C1 cho thấy không còn lấy mã của Chi cục: không phiếu nào có giá trị thì để trống.
- Ca C2 cho thấy lấy phiếu mới nhất **có giá trị**.
- Ca C3 xét cả phiếu xuất.
- Ảnh: `anh/qhns-C1..C4.png`. Nhật ký: `run/qhns.out.txt`.
- **INV_LOCAL hits:** 7, gồm `book-prices` và 4 lần `GET /api/bin-card/book?...` khớp 4 ca. **BLOCKED** `[]`.
- *Ngoài phạm vi, chưa kiểm:* cột Tồn khác nhau giữa các ca. C3 cộng 300 + 978 = 1.278, nhưng 2 phiếu nhập là **2 mặt hàng khác nhau** (GOODS 1503 và 1502). Ở C4, tồn đầu kỳ suy ra là 595. Tôi chưa xác minh ca nào đúng, ghi lại để soát sau.

## 3. V99/V100 (`581757aa9`): ĐẠT (Thẻ kiểm kê)

**Không có thẻ Chờ duyệt phù hợp sẵn có:**
- 53 thẻ Chờ duyệt trên DEV đều thuộc CC-HN.
- Tài khoản test thuộc Hà Nội chỉ có admin_dtnn, mà admin_dtnn có quyền cấp Cục nên không phân biệt được.

**Nên đã tạo dữ liệu mới** (ghi ở `tao-moi.tsv`):
- **Tạo Dự thảo:** thẻ kiểm kê **7253 `CT-THE-KK/0002/CC-KV3`**, lô VT.N_Lô (91891), Điểm kho Vũ Thư. Tài khoản **thuong_test** (Trưởng điểm kho, không nằm trong chuỗi ký) tạo qua menu Thêm mới. Kịch bản chỉ cho qua đúng 1 `POST stock-card/create`.
- **Gửi duyệt:** tài khoản **thukho_kv3** gửi nội bộ qua `PUT /stock-card/7253/submit` (BE local, cùng payload FE). Chân Thủ kho chọn `thukhocc3`; Kế toán trưởng `luong_kt_cc3` và Tổ trưởng `luong_thutruong` để mặc định.
  - Lần gửi đầu chọn Thủ kho là chính người gửi thì lỗi 500 `fake-sign-service:8110 No such host`: BE local không gọi được dịch vụ ký. DB đã rollback (Dự thảo, 0 link, 0 chữ ký).
  - *Không kiểm được:* bpm có để lại process mồ côi hay tệp đã chốt trên kho tệp từ lần lỗi đó không.
- **SELECT sau khi gửi:**
  - `APPROVAL_STATUS = ChoDuyet`, `SIGN_SUBMIT_MODE = INTERNAL`, `PROCESS_INSTANCE_ID = 8e961cbc-…`.
  - `CREATED_BY = thuong_test`.
  - Người gửi duyệt (`DOCUMENT_LINK CURRENT_VERSION` sớm nhất) = **thukho_kv3**.

**So danh sách Thẻ kiểm kê (Muối trắng)** qua menu, BE local:

| Tài khoản | Vai với thẻ 7253 | Dự thảo 7253 (trước Gửi duyệt) | Chờ duyệt 7253 | Mong đợi |
|---|---|---|---|---|
| thukho_kv3 | **người Gửi duyệt** (không tạo, không phải chân ký) | CÓ | **CÓ** | thấy |
| thuong_test | **người tạo Dự thảo**, cùng điểm kho, không trong chuỗi ký | CÓ | **KHÔNG** | không thấy: người lập là người Gửi duyệt |
| luong_chicuc3 | Xem ở nút Chi cục CC-KV3 | CÓ | **CÓ** | thấy (Quản trị kho) |
| admin_dtnn | Xem ở nút Cục (CUC-TEST, tổ tiên của CC-KV3) | n/a | **CÓ** | thấy (cấp Cục) |
| luong_chicuc2 | Chi cục KV2, ngoài phạm vi | n/a | KHÔNG | không thấy (phạm vi kho) |

- **Dự thảo của người khác (V99):**
  - Thẻ kiểm kê 2935 do thukho_kv3 tạo: thuong_test và luong_chicuc3 thấy.
  - Thẻ kho Dự thảo 2930, 2931 do thukho_kv3 tạo: thuong_test và luong_chicuc3 thấy.
  - 7253 lúc còn Dự thảo: thukho_kv3 và luong_chicuc3 thấy.
- Nhật ký: `run/vis0-*` (trước khi tạo), `run/vis1-*` (Dự thảo 7253), `run/vis2-*` (Chờ duyệt). Ảnh: `anh/vis-<user>-{dt,cd}-stock-card-muoi.png`.
- **INV_LOCAL hits:** mỗi lượt 8, gồm `POST /api/stock-card/search` và `POST /api/bin-card/search`. **BLOCKED** `[]` ở mọi lượt chỉ đọc.
- **Chưa phủ:**
  - Chân ký **đang chờ** và chân **đã ký**: người giữ là `thukhocc3`, `luong_kt_cc3`, `luong_thutruong`, không có mật khẩu. Ở BE, đây là vế `approvalEngine.signableOwnerIds` và `findSignedOwnerIds` (`CardPendingVisibility.java`); chỉ đọc mã, chưa E2E.
  - **Thẻ kho** Chờ duyệt: cùng `CardPendingVisibility`, nhưng KV3 không có thẻ kho Chờ duyệt. Chỉ thấy admin_dtnn (cấp Cục) đọc được 20 thẻ kho Chờ duyệt ở CC-HN.

**Ghi nhận phụ (ngoài 3 việc, chưa xác định nguyên nhân):**
- `POST stock-card/search` của admin_dtnn với Lương thực (77), `page=6, size=100` (dòng 501–595) trả **500 ORA-01795** (traceId `a2396ff5-14b1-43dd-8a55-259a5a1cccc5`). Cùng các dòng đó với `size=10` thì vẫn 200. Nghi do một bước nạp dữ liệu (enrich) dùng mệnh đề IN quá 1000 phần tử; tôi chưa đọc log BE nên chưa biết file:dòng (`run/ora1795.out.txt`).
- Ở danh sách của thuong_test, dòng thẻ 2935 (người tạo là thukho_kv3) vẫn hiện nút Sửa và Xóa (`anh/vis-thuong_test-cd-stock-card-muoi.png`). Quy định vòng 108 R01 là chỉ người lập được Sửa/Xóa. Tôi chưa thử bấm, nên chưa rõ BE có chặn không.

## Dữ liệu để lại trên DEV
Thẻ kiểm kê **7253** đang ở Chờ duyệt, chờ `thukhocc3` ký chân Thủ kho. Chi tiết ở `tao-moi.tsv`. Chưa huỷ, vì huỷ cũng là thao tác ghi; cần anh quyết.
