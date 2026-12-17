# T-433 — Verify E2E D52, D54, D57, D58 — 17/12/2026

Môi trường: web DEV `http://10.15.24.72:8095`, DB DEV (chỉ SELECT). Không sửa code, cấu hình hay dữ liệu có sẵn.
D52 + D57 do việc con T-438 làm (chi tiết: `d52-d57/BAO-CAO.md`), đã đối chiếu lại với chữ trong các PDF đã lưu. D54 + D58: kịch bản và bằng chứng ở `d54-d58/`.

## Kết luận

| Mã | Kết luận | Phần chưa kiểm được trên giao diện |
|---|---|---|
| D52 | **ĐẠT** | Ca người lập khác Chi cục với kho (DEV không có dữ liệu) |
| D54 | **ĐẠT** ở Dự thảo, Chờ duyệt, Đã duyệt. Từ chối, Đã hủy: **đạt ở mức test mã nguồn, chưa E2E** với văn bản có bản Word | QLVB giả lập trên DEV luôn trả Đã duyệt. Có 1 ca biên đề xuất Bug (mức Thấp) |
| D57 | **ĐẠT** | — |
| D58 | **ĐẠT theo luật hiện tại** (giả định Q88-SA) | Bắt đầu / Kết thúc thành công đến cùng (chỉ kiểm quyền) |

## D52 — Bản in BKCH, ô *Đơn vị*

| BKCH | Hình thức / trạng thái | Chữ trong PDF (`GET …/business-minutes/{id}/render` 200) | Chi cục của kho trong DB |
|---|---|---|---|
| 37371 | ĐCNB, Đã duyệt | `ĐƠN VỊ: CHI CỤC DTNN KHU VỰC III` | 90055 Chi cục DTNN khu vực III |
| 37013 | ĐCNB, Đã duyệt | `ĐƠN VỊ: CHI CỤC DTNN KHU VỰC II` | 90070 Chi cục DTNN khu vực II |
| 37255 | ĐCNB, Chờ duyệt | `ĐƠN VỊ: CHI CỤC DTNN KHU VỰC II` | 90070 |
| 33504 | Đấu thầu | `ĐƠN VỊ: CHI CỤC DTNN KHU VỰC I` | DTNN khu vực I |
| 34087 | Nhập khác | `ĐƠN VỊ: CHI CỤC DTNN KHU VỰC I` | DTNN khu vực I |

Người xem là `admin_dtnn` nên tên in ra không lấy theo đơn vị người xem. 36350 và 38199 ký ngoài hệ thống, *Xem văn bản* trả tệp tải lên nên không áp dụng.

## D54 — Căn cứ quản lý hàng có bản Word tải lên

Quy định: `quan-ly-van-ban.md:285`. Văn bản tự tạo qua giao diện: **38255** (401/QĐ-CDTNN). Bản Word tải lên có dòng đánh dấu `T433-WORD-TAI-LEN-261217`.

| Trạng thái | Kết luận | Giá trị | Mức bằng chứng |
|---|---|---|---|
| Dự thảo, chưa tải lên (đối chứng) | ĐẠT | PDF dựng theo mẫu, không có dòng đánh dấu | E2E |
| Dự thảo, đã tải lên | ĐẠT | PDF có `T433-WORD-TAI-LEN-261217` | E2E |
| Chờ duyệt | ĐẠT | PDF có dòng đánh dấu, cùng 105.194 byte với bản ở Dự thảo | E2E |
| Đã duyệt | ĐẠT | Tệp khác (111.409 byte), có thêm khối `Đã ký · Hệ thống QLVB (giả lập) · Đã ban hành · Ngày ký: 17/12/2026 13:56:42` = bản QLVB trả về | E2E, QLVB giả lập |
| Từ chối | Đạt ở test | `T433-WORD-TAI-LEN Từ chối QLVB Ngày từ chối: …` = bản tải lên kèm dấu Từ chối | Test tạm chạy mã nguồn thật, kho tệp mock (`out/d54-probe-test.xml`, 3/3) |
| Đã hủy | Đạt ở test | `T433-WORD-TAI-LEN` | Như trên |

Đối chứng trên DEV, chỉ xem (hai văn bản này **không có** bản Word tải lên): 13008 Từ chối trả tệp `q_-cdtnnkv-i_20261110205023191.pdf`, 16254 Đã hủy trả `q_-cc-hn_20261112095113255-signed-….pdf`. Tên tệp mang mốc tháng 11, tức là trả tệp đã lưu chứ không dựng lại.

Giới hạn: bản QLVB giả lập vẫn in `Số: …`. Chưa kiểm với QLVB thật nên chưa xác nhận được số văn bản và khối chữ ký thật.

## D57 — BBGN Vật tư không có cột serial

| Nơi kiểm | Kết luận | Giá trị |
|---|---|---|
| Lưới trên form (DOM), 5 BBGN: 35503, 35425, 23381, 23348, 13095 | ĐẠT | `STT · Tên VTHH · Đơn vị tính · Số lượng · Đơn giá · Thành tiền (đ) · Ghi chú` |
| Bản in của 5 BBGN trên | ĐẠT | Cùng bộ cột; tìm `serial / seri / số máy / thiết bị / imei` ra 0 dòng ở cả 5 PDF |
| Cấu hình DB (doc_type 403) | ĐẠT | 78 trường đang dùng, 0 trường serial / quy cách thiết bị |

## D58 — Quyền thao tác node (⊕, Bắt đầu, Kết thúc)

**Giả định Q88-SA (chờ BA):** docs (`0-thiet-ke-tong-quan.md:595, 601`) nói quyền thao tác cấp ở Quản trị hệ thống, Phân quyền kho chỉ cấp quyền xem. Code hiện tính quyền thao tác từ Phân quyền kho (`WAREHOUSE_PERMISSION.CAN_VIEW` ở Chi cục trở xuống, `DocBranchUserScope.java:41, 154`). Kết luận dưới đây chỉ là **code chạy đúng luật hiện tại**. BA chốt nguồn khác thì phải sửa `DocBranchUserScope` và kiểm lại.

| Tài khoản | Quyền kho trong DB | Nhánh KV I | Nhánh KV III |
|---|---|---|---|
| `giamsat_luong` | chỉ Cục (5) | `viewOnly=true`, ⊕ 0/61 (cây 38204) | `viewOnly=true`, ⊕ 0/57 (cây 37875) |
| `admin_dtnn` | Cục (5) + KV I (6) + điểm kho Phúc Lý (9) | `viewOnly=false`, ⊕ 20/61 | `viewOnly=true`, ⊕ 0/57 |
| `luong_chicuc3` | KV III (90055) | không thấy nhánh / không mở được cây 38204 | `viewOnly=false`, ⊕ 20/57 |
| `luong_chicuc2` | KV II (90070) + ĐK6.KV2 | không mở được cây (400 "Không tìm thấy chứng từ…") | như bên trái |

- `admin_dtnn` là ca "có quyền ở Cục nhưng cũng được cấp ở Chi cục": thao tác được đúng Chi cục được cấp, chỉ xem Chi cục còn lại.
- **Bắt đầu** (38255, nhánh chưa bắt đầu): ⊕ *Bắt đầu thực hiện nhập hàng* chỉ hiện ở KV I với `admin_dtnn`, chỉ ở KV III với `luong_chicuc3`, không hiện với `giamsat_luong`.
- **Gọi thẳng** `POST 38255/start-execution` và `finish-execution`: không đủ quyền thì 400 `Chỉ người thuộc Chi cục … và có quyền thao tác mới thực hiện được; người dùng cấp Cục chỉ xem.` Đủ quyền thì qua bước kiểm quyền, dừng ở điều kiện nghiệp vụ (400 `… chưa có Quyết định giao nhiệm vụ nhập hàng cho các điểm kho đã duyệt…` / `Chỉ kết thúc nhập hàng được khi quyết định đang ở trạng thái "Đang thực hiện"…`).
- **Kết thúc** (bấm node trên cây 37875): `luong_chicuc3` ra hộp *Không thể kết thúc nhập hàng* (còn BKCH/0008 Chờ duyệt); `giamsat_luong` và `admin_dtnn` bấm không có gì xảy ra.
- **Cấu hình** `IMPORT_BRANCH_RULE.BRANCH_ACTION_OWN_UNIT_ONLY`: DEV và **SIT đều đã bật** (`VALUE=IMPORT, STATUS=1`, SELECT 17/12). SIT chỉ kiểm cấu hình, không chạy giao diện.

Lần chạy đầu của `giamsat_luong` trên 38255 trang trắng (`out/d58-giamsat.txt`); chạy lại ra đủ 25 node, ⊕ 0 (`out/d58-giamsat-lan2.txt`).

## Đề xuất Bug (AC-2)

Không có mã nào KHÔNG ĐẠT ở luồng chính. Có 1 ca biên của D54:

- **Từ chối, đầu văn bản bị cập nhật sau lúc từ chối hơn 60 giây ⇒ Xem bỏ bản tải lên, chuyển sang đường dựng theo mẫu** (trái `quan-ly-van-ban.md:285`). Mức đề xuất: Thấp.
  - Nguồn: `DocRejectedViewStamp.java:54` (`EDIT_TOLERANCE_SECONDS = 60`) trả rỗng; `DocTemplateRenderServiceImpl.java:445, 477` coi Từ chối là được dựng lại từ mẫu.
  - Bằng chứng: test tạm đi vào đường dựng mẫu, dừng ở lỗi do mock nên chưa thấy bản in cuối. Chưa tái hiện trên giao diện.
  - Khả năng gặp: luồng từ chối bình thường lệch 0–1 giây. DEV có văn bản Từ chối bị cập nhật muộn hơn nhiều (14422, 14216, 12720: khoảng 15 ngày), đều là QĐ xuất và không có bản Word.
  - Hướng sửa: văn bản gửi QLVB (`EXT_SYSTEM`) ở Từ chối luôn trả tệp đã gửi, vì không sửa lại được (`quan-ly-van-ban.md:45`); thêm test.

Ghi nhận cho **D49**, không tính vào D54: popup Xem ở Từ chối (13008) và Đã hủy (16254) còn nút *Tải file*, trong khi `quan-ly-van-ban.md:272` quy định hai trạng thái này chỉ xem.

## Dữ liệu tạo mới

`d54-d58/tao-moi.tsv`: **38255** (401/QĐ-CDTNN, Đã duyệt), còn trên DEV, cần đưa vào đợt dọn dữ liệu E2E. D52/D57 không tạo dữ liệu. Test tạm `T433D54ProbeTest` đã gỡ khỏi kho mã, bản sao ở `d54-d58/T433D54ProbeTest.java.txt`.
