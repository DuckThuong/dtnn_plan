# Câu hỏi SA / tester / PM + theo dõi nội bộ — QLNH 18/12/2026 (mốc docs `71e46da64`)

Cộng dồn từ `plan and other/qlnh-16-12-2026/cau-hoi-SA-tester-PM-261216.md`. Câu gửi BA ở `qa-cau-hoi-261218.md`. Câu SA (hệ thống ngoài) ở `qa-cau-hoi-261218-ngoai-ba.md`. Tester: không gửi câu hỏi, theo chốt ngày 17/12 (docs là nguồn gốc).

Viết tắt: **BC** = `plan and other/qlnh-18-12-2026/bao-cao-tong-hop-261218.md` · **BC16** = `plan and other/qlnh-16-12-2026/bao-cao-tong-hop-261216.md` · **TTD** = `plan and other/qlnh-18-12-2026/task-ton-dong-261218.md`.

## 1. Gửi PM

Không còn câu nào. B12 (phạm vi app mobile) đã đóng, xem §3.

## 2. Tình trạng (nội bộ)

| Nhóm | Còn mở | Ở file |
|---|---|---|
| Gửi BA | **2** (VIS-1, VIS-2, mới 18/12) | `qa-cau-hoi-261218.md` |
| Gửi SA | **1** (Q88: nguồn chức năng Quản trị hệ thống, thêm vế *Đổi người ký* theo vòng 95–96) | `qa-cau-hoi-261218-ngoai-ba.md` |
| Gửi tester | 0 (bỏ từ 17/12) | — |
| Gửi PM | 0 (B12 đóng 18/12) | — |

## 3. Đóng từ 16/12 đến 18/12

| Mã | Nội dung | Lý do đóng | Căn cứ |
|---|---|---|---|
| B12 | Kịch bản kiểm thử nhập hàng (`690d48fcf`) mục I.2 *phiên bản APP* (mã 184–280+, mã 210 quét QR): đợt này có làm app mobile không | @thuongtd6 chốt 18/12: chỉ làm **Web**; app mobile không thuộc vùng làm việc của nhóm ⇒ không gửi PM, đóng App-I.2 | — |
| KB-211 (19 mã Lệch) | Đối chiếu kịch bản kiểm thử mã 211–271 với web (`plans/verify-261217/T-394/kb211-cau-hoi.md`) | Gác cùng lý do với B12: kịch bản mục I.2.2.2–I.2.2.5 viết cho app mobile (`plans/verify-261215/KB-211-doi-chieu.md:3, 8`) | — |
| Q2-PM | D19 phải đổi kỳ vọng 2 test của PM-2547 (LNK) | D19 làm xong ở lô 3 (T-385…T-393) | TTD mục *Đã xoá* |
| 10 câu BA (16/12, rà lại 17/12) | Q11-SA · CAT-SA · Q19.1 · Q20.3 · Q88-SA · Q16.1 · Q17.1 · Q5.1 · Q23.1 · Q28 | BA trả lời đủ ngày 17/12. Đã thành task TTD (A) #15–#24; Q28 chuyển D43 (C) | `Q&A/ba-reply-261217-1300-nhap-hang-10-cau-con-lai.md` |
| Q11 (ngoài BA) | `SYNC_CONTRACT_GOODS.GOODS_ID` | BA chốt sửa ở bước đồng bộ; anh chốt nhóm mình làm (TTD #24) | `qa-cau-hoi-261218-ngoai-ba.md` §2 |

Câu đóng trước 16/12 và 34 câu BA-84: xem `plan and other/qlnh-16-12-2026/cau-hoi-SA-tester-PM-261216.md` §5 (giữ nguyên, không chép lại).
