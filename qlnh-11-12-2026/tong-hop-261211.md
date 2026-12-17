# Tổng hợp issue đã sửa và thay đổi — 11/12/2026

Chi tiết từng issue: `bao-cao-jira-261211.md`. Các đợt chạy trên DEV: `trang-thai-script-dev.md`. Câu hỏi BA: `cau-hoi-BA-vong-76-78-261211.md`.

## 1. Issue Jira

| Jira | Nội dung | Cách sửa | Trên DEV | Jira |
|---|---|---|---|---|
| PM-1995 | BBXNKLCVHT: mở sửa bản đã lưu, đổi Họ tên Bên A thì Chức vụ không đổi theo | Cấu hình ACTION_POLICY `sourceRefreshOnParentChange` | Script đã chạy. Kiểm bản 14093: Phó Chi cục trưởng ↔ Chi cục trưởng đổi đúng | Resolved |
| PM-1944 | Bản in PNK in họ tên người ký (ký tay ngoài hệ thống) | Cơ chế có từ 10/12. Gắn vai Thủ kho cho chức vụ TEST_TK (dữ liệu) | Script dữ liệu đã chạy. Bản in 37391 in đủ 3 tên | Resolved |
| PM-1987 | Popup Kết thúc thiếu Bảng kê PNK / BBĐC / BBGN | Code có từ 10/12, đã vào main. Thêm test | FE và BE trên DEV đã có code | Resolved |
| PM-1990 | BBĐC ĐCNB Đã duyệt: "Đổi người ký" chỉ hiện khi người được Hủy bị khóa hoặc rời đơn vị | Code có từ 10/12, đã vào main. Thêm test | Chạy FE local + BE DEV, kết quả giống local | Resolved |
| PM-1991 | BBGN ở mọi luồng LT/Muối | Có từ 10/12. Chỉ kiểm | 60/62 cây có node BBGN (2 cây còn lại là bản ghi Chưa thực hiện). Tổng kết đủ 13 tổ hợp | Resolved |
| PM-1239 | TBGH khi nhánh đã Kết thúc chỉ còn Xem / Xóa | Có từ trước. Chỉ kiểm | Đạt | Resolved |
| PM-1602 | PNK ĐCNB: Đơn giá lấy từ PXK, Thành tiền đúng | Có từ 10/12. Chỉ kiểm | Phiếu lập mới đúng. 2 phiếu cũ (37391, 37511) để nguyên theo anh chốt | Resolved |
| PM-2012 | LNK ĐCNB / ĐCGCC chỉ còn 1 cột Đơn giá, tự điền giá PXK | Script cấu hình + backfill 1 dòng cũ. FE giữ cờ `defaultChoice` (nhiều mức giá thì không tự chọn giá đầu) | Đã chạy 2 script. Bản in LNK 37508 đúng | Resolved |
| PM-2013 | LNK Ký hiệu / PNK Mã số lấy theo mã hàng | Form LNK (anh đã chạy lúc 10:11) + script mẫu in `NH_GOODS_SYMBOL_TEXT` | Đã chạy. Bản in LNK 845 có Ký hiệu, bản in PNK 879 có Mã số | Resolved |
| PM-2004 | BBXNKLCVHT: tải file về không mở được | FE `fileExtensionOf` lấy đuôi theo MIME | Chưa lên DEV (cần build FE) | In Progress |
| PM-1988 | BBĐC hiện đủ số PNK | FE (commit d22685da ngày 10/12) | Chưa lên DEV (cần build FE) | In Progress |

## 2. Commit hôm nay (chưa push)

| Repo | Commit | Nội dung |
|---|---|---|
| BE | `b510ae06a` | 8 script `update-nhap-hang-261211-*` kèm ROLLBACK (PM-1995, PM-2012, PM-2013), 3 tệp test thêm ca cho PM-1944, PM-1987, PM-1990 |
| FE | `4a77aa12` | `document-file-name.util.ts` (PM-2004), `document-dynamic-field-options.api.ts` (PM-2012, giữ `defaultChoice`), 3 spec mới + 1 spec sửa |

Kiểm trước commit:
- BE: `:config-engine-service:test` gồm 416 tệp, 3190 test, 0 lỗi (68 skip có sẵn từ trước).
- FE: tsc 0 lỗi; biome lint không báo lỗi; Karma 7010/7011. Ca lỗi duy nhất là lỗi có sẵn từ trước, lệch pixel ở `dynamic-param-field.component.spec.ts:245`.

## 3. Script đã chạy trên DEV hôm nay (đều có ROLLBACK)

| Mã tệp | Tệp | Issue |
|---|---|---|
| 89da4bc07353 | `update-nhap-hang-261211-bbxnkl-chuc-vu-ben-a.sql` | PM-1995 |
| 4b59e5303e20 | `docs/database/data-261210-chuc-vu-thu-kho-gan-vai-keeper.sql` | PM-1944 |
| 2ba37940a15f | `update-nhap-hang-261211-lnk-dcnb-don-gia.sql` | PM-2012 |
| aef2df6e9335 | `update-nhap-hang-261211-lnk-dcnb-don-gia-backfill.sql` | PM-2012 |
| 59b16d743fec | `update-nhap-hang-261211-goods-symbol-code.sql` | PM-2013 |

SIT: chưa chạy script nào.

## 4. Còn lại

- Push BE + FE và build FE lên DEV: chờ anh cho phép. Sau khi build thì chuyển PM-2004 và PM-1988 sang Resolved.
- Bản sửa FE `defaultChoice` còn đổi hành vi tự chọn ở BBBGHSO (Hàng hóa trong lưới tài liệu) và DSDTQG (Loại serial): sẽ chỉ tự chọn dòng được đánh dấu.
- Câu hỏi BA:
  - 36 câu vòng 76–78.
  - D1: "Đổi người ký" cho bản Đã duyệt ở menu danh sách hay chỉ ở màn chi tiết.
  - D2: dữ liệu cũ PM-1602 (anh đã chốt để nguyên).
  - PM-2013: hậu tố mã hàng sau tên (`NH_LNK_GOODS_SYMBOL_SUFFIX`); các ô Ký hiệu nhập tay ở BBLM / BBBGM.
- Ngoài phạm vi: luồng LT có nút "KNCL sau khi nhập kho" hiện 2 lần (nút độ kín bị trùng nhãn).
- Lệch docs (`ra-soat-docs-261211.md`): LNK thiếu Năm kế hoạch, thứ tự nút trên LNK, phạm vi cây kho. Chưa tạo việc.
