# T-439 — E2E local (17/12/2026)

FE :4400 + config-engine :8104 chạy từ mã nhánh `thuongtd6/feat/update-qlnh`, dữ liệu DB DEV. AC-1, AC-2, AC-4 chỉ đọc (`a-can-cu.cjs`, `b-cay.cjs`). AC-3 chạy thật có ghi trên bản tự tạo (`c-go-that.cjs`, `proxy.cjs`): config-engine :8114 dựng từ commit BE `7078369fd` (đã gồm `aad414831`). Nhật ký: `log-*.txt`.

## AC-1 — Căn cứ quản lý hàng (mở qua menu)
| Trạng thái | Văn bản (id) | Nút popup | Tệp tải được | Kết quả |
|---|---|---|---|---|
| Dự thảo | 38245 | Gửi trình · Tải file Word · Tải lên file Word · Đóng | .docx 47.412 byte (dựng theo mẫu) | ĐẠT |
| Đã duyệt | 401/QĐ-CDTNN (38255) | Tải file · In · Đóng | PDF 111.409 byte, bản QLVB trả về | ĐẠT (tệp là PDF, xem Lưu ý) |
| Chờ duyệt | 20062 | Đóng | — | ĐẠT |
| Từ chối | 13008 | Đóng | — | ĐẠT |
| Đã hủy | 16254 | Đóng | — | ĐẠT |

Danh sách, dòng Đã duyệt: ⋮ In · Tải file; Tải file ra 401_QĐ-CDTNN.pdf.

## AC-2 — Chứng từ nhập hàng (mở bằng URL, không qua cây)
| Trạng thái | Chứng từ (id) | Nút popup | Tệp | Kết quả |
|---|---|---|---|---|
| Dự thảo | BKCH/0788/2026/CC-HN (37389) | Lưu · Lưu và gửi trình · Tải file · Đóng | PDF | ĐẠT |
| Chờ duyệt | BKCH/0008/2026/CC-KV3 (38249) | Tải file · Đóng | PDF | ĐẠT |
| Đã duyệt | BBGN/0013/2026/CC-KV3 (38033) | Tải file · In · Đóng | PDF | ĐẠT |
| Từ chối | BBGN/0001/2026/CC-KV3 (37398) | Tải file · Đóng | PDF | ĐẠT |
| Đã hủy | BBDC/1045/2026/CC-HN (38258) | Tải file · Đóng | PDF 61.191 byte | ĐẠT (`log-b5.txt`) |

## AC-3 — Gỡ file Word
- Giao diện (MÔ PHỎNG trạng thái đã tải lên và phản hồi gỡ): nút Gỡ hiện khi có file tải lên, bấm thì gửi đúng DELETE, xong nút biến mất. ĐẠT
- BE thật, chỉ thử các ca bị từ chối: Chờ duyệt / Đã duyệt ⇒ 400 "Chỉ văn bản ở trạng thái Dự thảo mới được gỡ…"; Dự thảo không có file ⇒ 400 "Văn bản không có file Word tải lên nào để gỡ." ĐẠT

### Chạy THẬT trên bản Dự thảo tự tạo — id 38291 (404/QĐ-CDTNN), 17/12 15:41–15:44, `log-c5.txt`
| Bước | Gọi BE | Bản xem (PDF) | Tải file Word | Nút Gỡ | Kết quả |
|---|---|---|---|---|---|
| 1. Chưa tải lên | status, render 200 | bản theo mẫu, 102.712 byte | bản theo mẫu, 47.575 byte | không có | ĐẠT |
| 2. Tải lên .docx có dòng "T439 BAN TAI LEN" | POST draft-word 200 | có dòng đó, 103.810 byte | đúng tệp đã tải lên (sha 56e2f659017d trùng) | có | ĐẠT |
| 2b. Mở lại trang | status, render 200 | vẫn có dòng đó | — | có | ĐẠT |
| 3. Bấm Gỡ | DELETE draft-word 200 | về bản theo mẫu, 102.712 byte | về bản theo mẫu, 47.575 byte | biến mất | ĐẠT |
| 3b. Mở lại trang | status `uploaded=false` | bản theo mẫu | — | không có | ĐẠT |

Không Gửi trình (proxy chặn cứng submit / approve / reject / cancel). Chưa thử tải lên nhiều lần rồi gỡ.

Bản tự tạo: 38263, 38290, 38291, đều đã xoá (DB: STATUS = 0). 38263 và 38290 là hai lượt hỏng do công cụ thử, không phải lỗi mã: tệp .docx thử đóng gói sai nên BE trả 400 "Chỉ được tải lên file Word (.docx) hợp lệ" (xác nhận bằng log BE ở lượt 38290; lượt 38263 dùng cùng cách đóng gói). Đóng gói lại tệp thử thì tải lên được ngay, không sửa mã.

## AC-4 — Popup mở từ cây (Quản lý nhập hàng → Nhập hàng → Lương thực → Hình thức → QĐ)
| Nguồn | Văn bản (id) | Nút popup | Kết quả |
|---|---|---|---|
| ke-hoach | T371-PM2543-NH-LT-01/QĐ-CDTNN (38204) | Tải file (PDF) · Đóng | ĐẠT |
| QLVB | 401/QĐ-CDTNN (38255) | Tải file · In · Đóng | ĐẠT |

## Lưu ý
Bản QLVB trả về của văn bản Đã duyệt trên DEV là PDF đã ký số, không có .docx. Hệ thống trả nguyên tệp đó, nút ghi "Tải file"; không có tệp thì dựng .docx từ mẫu.
