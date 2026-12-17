# Câu hỏi SA / tester / PM + theo dõi nội bộ — QLNH 16/12/2026 (mốc docs `72eb0f0ec`)

> **17/12/2026:** câu SA đã gộp về `qa-cau-hoi-261216.md`; câu tester bỏ. File này còn câu gửi PM (§3) và phần theo dõi nội bộ.
>
> Cộng dồn từ `plan and other/qlnh-14-12-2026/cau-hoi-SA-tester-PM-261214.md`. File QA `qa-cau-hoi-261216.md` **chỉ có câu gửi BA mà docs chưa trả lời**. File này giữ câu gửi PM và phần theo dõi nội bộ (câu đã đóng, cách đếm). 34 câu BA đợt 14/12 đã được BA trả lời ở BA-84 → chuyển vào mục 5.

Viết tắt nguồn: **BA-84** = `docs/business/docs/nhap-hang/Q&A/ba-review-261215-1402-nhap-hang-phan-hoi-34-cau-vong-84.md` · **RS-A** = `plans/ra-soat-v84-261216/bao-cao-ra-soat-ba-v84-261216.md` · **PL** = `plans/ra-soat-v84-261216/plan-qlnh-261216.md` · **TL** = `plans/ra-soat-v84-261216/dev-tra-loi-ba-v84-261216.md` · **TH** = `plans/ra-soat-docs-261214/tong-hop-3-phan.md` · **CH** = `plans/ra-soat-docs-261214/cau-hoi-BA-cho-QA-docs.md` · **MP** = `plan and other/qlnh-14-12-2026/mapping-jira-docs-261214.md` · **BC** = `plan and other/qlnh-16-12-2026/bao-cao-tong-hop-261216.md` · **BC14** = `plan and other/qlnh-14-12-2026/bao-cao-tong-hop-261214.md`.

## 1. Gửi SA — ĐÃ GỘP VỀ BA (17/12/2026)

@thuongtd6 chốt 17/12/2026: câu thiết kế / kỹ thuật đọc như phần của BA ⇒ cả 10 câu (Q28, Q27-SA, Q3-SA, Q15-SA, Q87-SA, Q88-SA, Q11-SA, Q14-SA, CAT-SA, Q10-SA) chuyển sang `qa-cau-hoi-261216.md`, giữ nguyên mã. Sau rà docs 17/12 chỉ còn Q28, Q88-SA, Q11-SA, CAT-SA trong file QA; còn lại đóng (BC mục 3e). Không theo dõi ở file này nữa.

## 2. Gửi tester — BỎ (17/12/2026)

@thuongtd6 chốt 17/12/2026: không gửi câu hỏi tester — docs là nguồn gốc; docs cập nhật thì issue của tester tự bị từ chối. Các mục B2, TS1–TS5 đóng. Hai việc dev tự theo dõi (không phải câu hỏi):
- D16 (TS5 cũ): sau khi deploy BE có `678e60461` lên DEV, dev chạy lại `plans/T-411/ac4/render-preview-2dvt.js` (BBGN 2 ĐVT).
- D4 (TS4 cũ): chưa kiểm được vì mỗi lô × HĐ chỉ 1 BBĐC/BBGN còn hiệu lực — kiểm khi có bộ dữ liệu mới.

## 3. Gửi PM

| Mã | Câu hỏi | Căn cứ | Đề xuất dev | Jira / D | Trả lời |
|---|---|---|---|---|---|
| B12 | Kịch bản kiểm thử nhập hàng (`690d48fcf`) thêm mục I.2 *phiên bản APP* (mã 184–280+, mã 210 quét QR). Đợt này có gồm app mobile không? Code chỉ có `backend`, `fe-angular`, `wt` | `docs/test/kich-ban-kiem-thu/Phu luc II.7_Kich ban kiem thu Quan ly nhap hang_V1.0.docx` mục I.2; CH:25 | Đợt này chỉ web; app mở phạm vi riêng | — |  |
| Q2-PM | D19 (= V84-Q02) phải đổi kỳ vọng 2 test của commit `1533e3e31` (PM-2547) cho LNK (`DocExternalSignDateRulesTest.java:185`, `DocHeaderExternalApprovalDateTest.java:53`), vì BA-84 Q2 bác hành vi chặn ngày tương lai của LNK. Nhờ PM thống nhất với người làm PM-2547 trước khi sửa | BA-84:34; RS-A #10; PL #1 | Giữ nguyên phần BKCH của PM-2547; chỉ đổi phần LNK | PM-2547; D19 (= V84-Q02) |  |

## 4. Tình trạng (nội bộ)

| Nhóm | Còn mở | Ở file |
|---|---|---|
| Gửi BA | **10** (rà docs 17/12: 33 câu → 14 đóng theo docs · 6 dev tự quyết · 3 BA đã chốt nhưng md chưa sửa (không gửi) · còn 10 câu hỏi) | `qa-cau-hoi-261216.md` |
| Gửi SA | 0 — đã gộp về BA 17/12 | — |
| Gửi tester | 0 — bỏ 17/12 (docs là nguồn gốc) | — |
| Gửi PM | 2 | file này §3 |

Gộp trùng (giữ từ 14/12): Q30=B5, Q31=B6, Q32=B2, Q33=B7, Q34=B1, Q35=B8; B11 gộp vào Q8. Câu BA có phần hỏi SA ghi kèm "(BA/SA)" trong TL: Q21.1, Q24.1, B9.1 — tính 1 lần ở nhóm BA.

## 5. Câu đã đóng (nội bộ)

**Đóng trước 16/12 (giữ từ file 14/12):**

| Mã | Nội dung | Lý do đóng | Căn cứ |
|---|---|---|---|
| Q7 = B3 | Tích lượng in tấn hay kg | BA chốt **kg** ở vòng 82 T01 (`8128a12f1`); mẫu `PNK-261211.docx` đang in kg → A31 Đã khớp code, không mở lại PM-2023 | pnk:210-211; TH:278; CH:16; BC14:106 |
| P2 của T-270 | Bản in PNK in tên hay mã điểm kho | Vòng 82 R04 chốt in tên điểm kho → thành A69 | CH:25; TH:265 |
| A12 (mâu thuẫn P1/P2) | Ca hết chân nội bộ: chặn Gửi duyệt hay chuyển thẳng Đã duyệt | T-258 chạy thật trên DEV: chặn đúng; còn lại chỉ phần câu chữ → Q5 | BC14:59, BC14:76 |
| Tồn 11/12 #5 | Dữ liệu cũ PM-1602 (phiếu 37391, 37511) | Anh chốt để nguyên | TH:224 |
| Tồn 11/12 #7 | 36 câu BA vòng 76–78 | BA đã trả lời ở vòng 76–79; riêng 79 R07 còn lại → Q6 | TH:226 |
| Q18 | BBKK chọn cấp Nhà kho/Ngăn: có cho lập thêm BB cho ngăn/lô con trong cùng QĐ không? | Vòng 83 R03 trả lời: không — vị trí chồng nhau là trùng → task V83-R03a (+D22) | `chi-cuc-bb-kk.md:84` @ `9d74ec441`; TH:197 |
| R02 mục 5b | Vòng 83 R02 ghi sửa `quan-ly-van-ban.md` mục 5b nhưng commit `426ec54ed` không có | BA đã bù ở `bbab43557` (`quan-ly-van-ban.md:196`) | `bbab43557` |

**Đóng 16/12 — 34 câu BA đã trả lời ở BA-84** (kết luận code từng câu ở BC mục 3b; câu hỏi tiếp, nếu còn, mang mã mới ở `qa-cau-hoi-261216.md`):

| Mã | Nội dung | Lý do đóng | Căn cứ |
|---|---|---|---|
| Q16 | Ai đổi chân ký đơn vị đi khi đơn vị đi hết QTK | BA: QTK đơn vị đến không đổi; Quản trị HT gán; không nâng Cục → D3 (= V84-Q16); hỏi tiếp Q16.1 | BA-84:20, 95 |
| Q3 | Node Chi cục ĐCNB LT·Muối; nhánh đang chạy | BA: theo QĐ giao NV, chỉ nhánh mở mới → D9 + D48 (= V84-Q03) | BA-84:21, 97 |
| Q10 | BKCH bỏ dấu bắt buộc ô Giám sát | BA đồng ý; code đã khớp → verify D5 | BA-84:22 |
| B7 | "Không áp dụng" ở danh sách + file xuất NHVK | BA: hiện ở cả hai → V84-B7 | BA-84:23 |
| B5 | Vế "trừ BBĐC/BBGN hình thức khác" | BA thêm vế loại trừ; code đã khớp (T-288) → verify D4 | BA-84:24 |
| B1 | Sheet phụ file mẫu NHVK kiểu 2 | BA: không cần; code đã khớp → tester TS3 đóng PM-2039 | BA-84:25 |
| Q8 | Nợ/Có ở PNK cũ | BA: theo mẫu in, PNK bỏ kể cả phiếu cũ → D12 (= V84-Q08) | BA-84:26, 94 |
| Q6 | Docx gốc C20a-HD | BA: dựng theo mô tả, không cần docx → D11 (= V84-Q06) | BA-84:27 |
| Q1 | "Đổi người ký" ở ⋮ danh sách bản Đã duyệt | BA: hiện ở cả danh sách và chi tiết; md không sửa → D38 (= V84-Q01) | BA-84:33, 96 |
| Q2 | LNK cận trên Ngày ký | BA: dev hiểu ngược — gỡ chặn ngày tương lai cho LNK → D19 (= V84-Q02); hỏi PM Q2-PM | BA-84:34 |
| Q4 | "QĐ cấp Cục"; Số QĐ/Ngày ký PNK, BKPNK | BA: QĐ điều chuyển nội bộ cấp Cục; theo văn bản gốc cây → D10 (= V84-Q04) | BA-84:35 |
| Q5 | Câu báo hết người ký | BA: chỉ đổi chữ → D6 (= V84-Q05); hỏi tiếp Q5.1 | BA-84:36 |
| Q9 | BKCH nhập ngày phê duyệt ở đâu; ô 9 | BA: popup; ô 9 không bắt buộc; code đã khớp (PM-2547) → verify D13 | BA-84:37 |
| Q11 | BBĐC làm tròn đơn giá / Thành tiền | BA: Thành tiền = tổng phiếu → D15 (= V84-Q11) | BA-84:38 |
| Q12 | BBGN tổng theo ĐVT | BA: mỗi ĐVT 1 dòng, áp in → D16 (= V84-Q12) | BA-84:39 |
| Q13 | KLCVHT ký trong hệ thống | BA: giữ ký ngoài; R07 khi bật INTERNAL; code đã khớp → D7 (= V84-Q13) test khoá | BA-84:40 |
| Q14 | Nạp hàng theo cặp | BA: chỉ nạp dòng khớp cặp → D21 (= V84-Q14) | BA-84:41 |
| Q15 | Điều kiện "lệch có/không căn cứ" | BA: chỉ cảnh báo đúng 2 ví dụ → D20 (= V84-Q15) | BA-84:42 |
| Q17 | Đổi tên menu Danh mục | BA: đổi đồng bộ 3 nơi → D34 (= V84-Q17); hỏi tiếp Q17.1 | BA-84:43, 98 |
| Q19 | Lô trống chọn mặt hàng nào | BA: Danh mục đầy đủ theo loại hàng; code đã khớp (15/12) → verify D23 | BA-84:44 |
| Q20 | Thẻ lô "kho tương ứng" khi lấy Thủ kho | BA: theo cây Phân quyền kho, kế thừa xuống → D30 (= V84-Q20); hỏi tiếp Q20.3 | BA-84:45, 99 |
| Q21 | 19 BB nhập đầy kho CLKK | BA: hiện số QĐ xử lý cho mọi lô → D29 (= V84-Q21) | BA-84:46, 100 |
| Q22 | Mô tả lá / dấu `:` | BA: chỉ xét lá, lá trống để trống; giữ `:` → D31 (= V84-Q22) | BA-84:47, 101 |
| Q23 | Mã QHNS | BA: ≤20, thẻ cũ trống, In sổ theo Điểm kho/Chi cục → D25 (= V84-Q23); hỏi tiếp Q23.1 | BA-84:48 |
| Q24 | Số thẻ TK/TKK | BA: thẻ mới theo Nguyên tắc sinh số, thẻ cũ giữ → D28 (= V84-Q24) | BA-84:49, 102 |
| Q25 | Số tờ | BA: theo trang in thực tế, áp In sổ → D32 (= V84-Q25) | BA-84:50 |
| Q26 | Ghi chú dòng Thẻ KK | BA: ≤500, chỉ sửa Dự thảo → D33 (= V84-Q26) | BA-84:51 |
| Q27 | Nhãn "Tổ trưởng" thẻ đã ký | BA: "TỔ TRƯỞNG" cho mọi thẻ → D27 (= V84-Q27) | BA-84:52, 103 |
| Q29 | PM-2013 hậu tố mã hàng | BA: giữ hiện tại, thuộc QLCL → phía QLNH đóng | BA-84:53, 104 |
| B4 | Câu báo Tổ kiểm kê | BA: dùng câu hiện tại làm câu chính thức → V84-B4 | BA-84:54 |
| B6 | Ngày của việc | BA: Ngày gửi duyệt → V84-B6 | BA-84:55, 105 |
| B8 | Luật Mã bộ phận trùng vào nhvk:97 | BA: bổ sung md → V84-B8 | BA-84:56 |
| B9 | TBNH Số hợp đồng | BA: thêm theo prototype → A70 (= V84-B9) | BA-84:57 |
| B10 | Thẻ lô cột Ngăn / Lô | BA: tách 2 cột → A71 (= V84-B10) | BA-84:58, 106 |

Đếm đã đóng 16/12: **34** (8 ưu tiên + 26 còn lại của BA-84). Câu hỏi tiếp sinh ra từ BA-84 đã có kết luận theo docs 17/12: xem BC mục 3e.

**Vòng 86 + 87 (T-402, mốc 72eb0f0ec):** không có câu nào của qa-cau-hoi được vòng 86–87 trả lời. Vòng 86 R01 và vòng 87 R01–R03 do SaCTM hỏi, kết luận code ở BC mục 3c.

**Vòng 88 + 89 (T-403, mốc 72eb0f0ec):** không có câu nào còn mở được vòng 88–89 trả lời. Vòng 88 R01, R02 và vòng 89 R01, T01, T02 do SaCTM hỏi, đã đóng ở phía BA; kết luận code ở BC mục 3d.
