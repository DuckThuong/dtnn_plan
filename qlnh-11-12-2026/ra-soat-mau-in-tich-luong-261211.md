# Rà mẫu in còn "Tích lượng" tính bằng m² (T-226, PM-2023) — 11/12/2026

Phạm vi: chỉ liệt kê. Không upload, không ghi DEV, không commit. DEV chỉ chạy SELECT và GET.

## Kết luận
- Không có mẫu in nào khác ngoài **PNK** còn "Tích lượng … m²". Đơn vị m² cứng nằm trong `PNK-261210.docx`, đã được T-225 sửa thành `PNK-261211.docx` (kg) nhưng **chưa chạy trên DEV**.
- Phạm vi rà phủ 48/49 loại chứng từ có mẫu in + 10 tệp .docx trong repo. Còn một số phần chưa kiểm được, xem mục "Chưa kiểm được".

## Bảng 1 — Mẫu in có dòng Tích lượng
| Loại | Mẫu in (DEV `DOC_TYPE.TEMPLATE_PATH`) | Hiện trên bản in | Docs | Kết quả |
|---|---|---|---|---|
| PNK | `category/doc-templates/mauin-pnk-261210/pnk-261210.docx` | "- Tích lượng kho sử dụng: ${WH_USED_AREA} **m².**" (tệp repo `PNK-261210.docx`, đọc trực tiếp `word/document.xml`) | `phieu-nhap-kho.md:94` ô 12a = **kg**; `:211` "phiếu vật tư in thêm dòng *Tích lượng kho sử dụng* (kg)" | **LỆCH** — đúng PM-2023. Sửa trong repo: `PNK-261211.docx` (kg) + script `update-nhap-hang-261211-pnk-mau-in-tich-luong-kg(.sql/-ROLLBACK.sql)`, đang là tệp chưa commit. DEV vẫn trỏ mẫu 261210 |
| BBNTBQ | `quality/templates/2026/12/11/bien-ban-nghiem-thu-bao-quan-1112-nx_20261211134342730.docx` | "Tích lượng: …… **kg**." (bản in thử BBNTBQ id 37735) | `BB_NTBQ.md:79` Tích lượng thực tế (kg) | Khớp |
| BBBGK | `quality/templates/2026/12/09/bien-ban-ban-giao-kho-0912-kg_20261209152302320.docx` | Cột "Khối lượng (kg)", "1.000.000 kg" (bản in thử id 37736); không có chữ "tích lượng" | `Bien-ban-ban-giao-kho.md:75–77` Tích lượng thiết kế (kg) | Đơn vị khớp (kg). Nhãn in là "Khối lượng", không phải "Tích lượng thiết kế" — [Inference] mẫu cố ý đặt tên khác, không phải lỗi đơn vị |

## Bảng 2 — Mẫu in không có dòng Tích lượng (đã quét)
- Quét chữ trên bản in thử `render-current-template` (GET, mẫu hiện hành, chưa ký) của 48 loại: BBBGHSO, BBBGK, BBBGM, BBBGM_VT, BBDC, BBGN, BBGN_X, BBHD, BBKK, BBKTCL, BBKTCTCL, BBKTDK, BBKTKT, BBKTNK_CL, BBKTNQ, BBKTNQ_X, BBKTSL, BBKTVH, BBLDVH, BBLM, BBLM_VT, BBNDK_CL, BBNTBQ, BBTGN, BBTGN_VT, BBTK, BBTLDKT, BBXNKL, BBXNKL_X, BCKK_DXXL, BCKK_KCL, BCKQ, BC_DGTH, BKCH, BKCH_X, BKPN, LNK, LXK, PHH, PKNCL, PKTCL, PNK, PXK, QDKKC, QDNH, QDXH, TTNH, XHTT.
  - "Tích lượng": chỉ BBNTBQ (kg). Không có "m²" / "m2" / "mét vuông" nào là đơn vị diện tích. Một lần "m2" ở BBXNKL là dữ liệu test (hạng mục "PM-2004 m2").
  - Không còn `${...}` chưa điền trong 48 bản in.
- PXK: `DOC_TEMPLATE_FIELD` của PXK (51 dòng) **không có** placeholder `WH_USED_AREA`; bản in PXK id 37699 không có dòng tích lượng. Docs `phieu-xuat-kho.md:168` có ô 5 "Tích lượng kho sử dụng (kg)" nhưng **không mô tả dòng này trên mẫu in** — không phải lệch, chỉ ghi nhận.
- 9 tệp repo `doc-templates/`: BBGN-261208/261209/261209b/261210/261210b, LNK-3chan-261201/261209, PNK-md-261021: không có "Tích lượng", không có m² (đọc `word/document.xml`).
- Cấu hình `DOC_TEMPLATE_FIELD` toàn DEV: placeholder liên quan tích lượng / diện tích chỉ có BBBGK (`DOC_QTY`, `TOTAL_QTY`), BBNTBQ (`PLANNED_CAPACITY`), BCKQ (`RECEIVE_AREA`), PNK (`WH_USED_AREA`). `RECEIVE_AREA` của BCKQ là diện tích tiếp nhận, không phải tích lượng.

## Nhãn trường trên DEV (SELECT `DOC_TYPE_FIELD`) — đều đã kg
PNK `WH_USED_AREA` / `WH_REMAINING_CAPACITY`, PXK `WH_USED_AREA`, BBBGK `DOC_QTY` / `TOTAL_QTY`, BBNTBQ `PLANNED_CAPACITY` đều ghi "(kg)". Vậy m² của PM-2023 nằm ở **chữ cứng trong mẫu .docx**, không do nhãn DB.

## Còn m² ngoài mẫu in (không phải lỗi đơn vị tích lượng kg — để biết)
- Danh mục kho: 2 trường "theo diện tích (m²)" là có chủ đích theo `danh-muc-kho.md:151,153,167–180`. Code khớp: `Warehouse*` entity, `WarehouseExcelService`, `vi.json` (warehouse-form).
- Javadoc cũ ghi m²: `OpeningBalanceConstants.java:22`, `OpeningBalanceLine.java:26` (ghi "Tích lượng kho sử dụng (m²)"). Hành vi thật là kg (`OpeningBalanceExcel.java:38`, `vi.json:6711`, docs `so-du-khoi-tao.md:22` = kg). Chỉ là chú thích sai.
- Test fixture dùng nhãn "(m²)" cho `WH_USED_AREA`: `DocFieldValidationServiceCompareMessageTest.java:49–50,152–185` (chuỗi test tự dựng, không ảnh hưởng chạy thật).

## Đối chiếu docs — chỉ ghi, chưa sửa
1. `phieu-nhap-kho.md:94` và `quy-uoc-ql-nk.md:36` còn vết lịch sử "đổi đơn vị m² → tấn / tấn → kg". Nội dung hiện hành là kg. Chỉ là lịch sử, không phải lỗi.
2. `ra-soat-toan-bo-md-quy-trinh-nhap-hang.md:1244` ghi `phieu-xuat-kho.md:168` còn "(tấn)". Hiện `phieu-xuat-kho.md:168` là **kg** → mục tồn đọng đó đã được sửa.
3. Mẫu in PXK không in tích lượng; docs im lặng về mẫu in PXK → không có chỗ để đối chiếu.

## Chưa kiểm được (nêu rõ)
- Mẫu .docx của 48 loại trên DEV nằm ở MinIO; DEV không có API tải tệp mẫu theo khoá nên tôi chỉ đọc được **bản in đã điền**. Khối điều kiện (`if:`) bị ẩn trong bản in nên có thể còn chữ m² chưa lộ. [Inference] Nguy cơ thấp: mọi placeholder tích lượng/diện tích đã liệt kê ở trên không thuộc loại nào khác ngoài PNK, nhưng chữ cứng thì không thể loại trừ.
- BBCT: không có bản in nào đọc được (không có chứng từ xem được trong 5 bản ghi).
- Không có bản ghi chứng từ để in: CT-THE-KK, CT-THE-NK, STD (Thẻ kiểm kê, Thẻ kho, Sổ theo dõi bảo quản — tạo từ module khác), QDDCNB, Dat, TEST*. Thẻ kho / Thẻ kiểm kê đã gỡ Tích lượng theo T-122/T-123 (brain `gotcha/t-122…`, `t123…`).
- PNK với `WH_USED_AREA` có giá trị: bản in PNK id 879 không có dòng tích lượng vì ô trống (`DROP_IF_EMPTY`); mẫu 261210 chỉ xác minh qua tệp trong repo, không qua bản in DEV.
- Cách chạy: tải bản in bằng `tools/dev-sql-runner` (bearer) → trích chữ bằng `pdfjs-dist`; script tạm ở thư mục Temp, ngoài repo.
