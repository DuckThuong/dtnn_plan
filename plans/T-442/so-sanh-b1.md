# So sánh B1 (D56) — DEV, chỉ SELECT

## 1. Năm ô DECISION_NO
METHOD đã thử: NHAP_DCGCC, NHAP_TTIEP, TruocNhapKho, NHAP_CLKK_DK, XUAT_XKHAC, NHAP_DTHAU, (rỗng), NHAP_CLKK_CUC, NHAP_KHAC, NHAP_DCNB + DIRECTION=EXPORT (METHOD rỗng)

| Ô | ID | DIRECTION | METHOD | dòng cũ | dòng mới | mất dòng | thêm dòng | thêm không đúng kind | kết luận |
|---|---|---|---|---|---|---|---|---|---|
| BKCH | 32677 | IMPORT | NHAP_DCGCC | 1040 | 1159 | 0 | 119 | 0 | ĐẠT |
|  |  |  |  |  |  |  |  | thêm: E3B-261029-DCGCC/QĐ-CDTKV1; 389/QĐ-CDTNN; 390/QĐ-CDTNN; 359/QĐ-DTNN; 385/QĐ-DTNN; 315/QĐ-DTNN; 35/QĐ-DTNN; 38/QĐ-DTNN; 16/QĐ-DTNN; 18/QĐ-DTNN; 08/QĐ-DTNN; 296/QĐ-CUC-TEST… |  |
| BKCH | 32677 | IMPORT | NHAP_TTIEP | 1040 | 1040 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BKCH | 32677 | IMPORT | TruocNhapKho | 1040 | 1040 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BKCH | 32677 | IMPORT | NHAP_CLKK_DK | 44 | 44 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BKCH | 32677 | IMPORT | XUAT_XKHAC | 1040 | 1040 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BKCH | 32677 | IMPORT | NHAP_DTHAU | 1040 | 1040 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BKCH | 32677 | IMPORT | (rỗng) | 1040 | 1040 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BKCH | 32677 | IMPORT | NHAP_CLKK_CUC | 44 | 44 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BKCH | 32677 | IMPORT | NHAP_KHAC | 1040 | 1040 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BKCH | 32677 | IMPORT | NHAP_DCNB | 1040 | 1159 | 0 | 119 | 0 | ĐẠT |
|  |  |  |  |  |  |  |  | thêm: E3B-261029-DCGCC/QĐ-CDTKV1; 389/QĐ-CDTNN; 390/QĐ-CDTNN; 359/QĐ-DTNN; 385/QĐ-DTNN; 315/QĐ-DTNN; 35/QĐ-DTNN; 38/QĐ-DTNN; 16/QĐ-DTNN; 18/QĐ-DTNN; 08/QĐ-DTNN; 296/QĐ-CUC-TEST… |  |
| BKCH | 32677 | EXPORT | (rỗng) | 0 | 0 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BBGN | 27659 | IMPORT | NHAP_DCGCC | 1040 | 1159 | 0 | 119 | 0 | ĐẠT |
|  |  |  |  |  |  |  |  | thêm: E3B-261029-DCGCC/QĐ-CDTKV1; 389/QĐ-CDTNN; 390/QĐ-CDTNN; 359/QĐ-DTNN; 385/QĐ-DTNN; 315/QĐ-DTNN; 35/QĐ-DTNN; 38/QĐ-DTNN; 16/QĐ-DTNN; 18/QĐ-DTNN; 08/QĐ-DTNN; 296/QĐ-CUC-TEST… |  |
| BBGN | 27659 | IMPORT | NHAP_TTIEP | 1040 | 1040 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BBGN | 27659 | IMPORT | TruocNhapKho | 1040 | 1040 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BBGN | 27659 | IMPORT | NHAP_CLKK_DK | 44 | 44 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BBGN | 27659 | IMPORT | XUAT_XKHAC | 1040 | 1040 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BBGN | 27659 | IMPORT | NHAP_DTHAU | 1040 | 1040 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BBGN | 27659 | IMPORT | (rỗng) | 1040 | 1040 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BBGN | 27659 | IMPORT | NHAP_CLKK_CUC | 44 | 44 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BBGN | 27659 | IMPORT | NHAP_KHAC | 1040 | 1040 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BBGN | 27659 | IMPORT | NHAP_DCNB | 1040 | 1159 | 0 | 119 | 0 | ĐẠT |
|  |  |  |  |  |  |  |  | thêm: E3B-261029-DCGCC/QĐ-CDTKV1; 389/QĐ-CDTNN; 390/QĐ-CDTNN; 359/QĐ-DTNN; 385/QĐ-DTNN; 315/QĐ-DTNN; 35/QĐ-DTNN; 38/QĐ-DTNN; 16/QĐ-DTNN; 18/QĐ-DTNN; 08/QĐ-DTNN; 296/QĐ-CUC-TEST… |  |
| BBGN | 27659 | EXPORT | (rỗng) | 5715 | 5715 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BBXNKL | 5477 | IMPORT | NHAP_DCGCC | 1040 | 1159 | 0 | 119 | 0 | ĐẠT |
|  |  |  |  |  |  |  |  | thêm: E3B-261029-DCGCC/QĐ-CDTKV1; 389/QĐ-CDTNN; 390/QĐ-CDTNN; 359/QĐ-DTNN; 385/QĐ-DTNN; 315/QĐ-DTNN; 35/QĐ-DTNN; 38/QĐ-DTNN; 16/QĐ-DTNN; 18/QĐ-DTNN; 08/QĐ-DTNN; 296/QĐ-CUC-TEST… |  |
| BBXNKL | 5477 | IMPORT | NHAP_TTIEP | 1040 | 1040 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BBXNKL | 5477 | IMPORT | TruocNhapKho | 1040 | 1040 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BBXNKL | 5477 | IMPORT | NHAP_CLKK_DK | 44 | 44 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BBXNKL | 5477 | IMPORT | XUAT_XKHAC | 1040 | 1040 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BBXNKL | 5477 | IMPORT | NHAP_DTHAU | 1040 | 1040 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BBXNKL | 5477 | IMPORT | (rỗng) | 1040 | 1040 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BBXNKL | 5477 | IMPORT | NHAP_CLKK_CUC | 44 | 44 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BBXNKL | 5477 | IMPORT | NHAP_KHAC | 1040 | 1040 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BBXNKL | 5477 | IMPORT | NHAP_DCNB | 1040 | 1159 | 0 | 119 | 0 | ĐẠT |
|  |  |  |  |  |  |  |  | thêm: E3B-261029-DCGCC/QĐ-CDTKV1; 389/QĐ-CDTNN; 390/QĐ-CDTNN; 359/QĐ-DTNN; 385/QĐ-DTNN; 315/QĐ-DTNN; 35/QĐ-DTNN; 38/QĐ-DTNN; 16/QĐ-DTNN; 18/QĐ-DTNN; 08/QĐ-DTNN; 296/QĐ-CUC-TEST… |  |
| BBXNKL | 5477 | EXPORT | (rỗng) | 5715 | 5715 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| TBNH | 31594 | IMPORT | NHAP_DCGCC | 1091 | 1218 | 0 | 127 | 0 | ĐẠT |
|  |  |  |  |  |  |  |  | thêm: E3-261029-DCGCC/QĐ-CDTKV1; E3B-261029-DCGCC/QĐ-CDTKV1; 405/QĐ-CDTNN; 387/QĐ-CDTNN; 388/QĐ-CDTNN; 389/QĐ-CDTNN; 390/QĐ-CDTNN; 359/QĐ-DTNN; 385/QĐ-DTNN; 336/QĐ-DTNN; 315/QĐ-DTNN; 35/QĐ-DTNN… |  |
| TBNH | 31594 | IMPORT | NHAP_TTIEP | 1091 | 1091 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| TBNH | 31594 | IMPORT | TruocNhapKho | 1091 | 1091 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| TBNH | 31594 | IMPORT | NHAP_CLKK_DK | 44 | 44 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| TBNH | 31594 | IMPORT | XUAT_XKHAC | 1091 | 1091 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| TBNH | 31594 | IMPORT | NHAP_DTHAU | 1091 | 1091 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| TBNH | 31594 | IMPORT | (rỗng) | 1091 | 1091 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| TBNH | 31594 | IMPORT | NHAP_CLKK_CUC | 44 | 44 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| TBNH | 31594 | IMPORT | NHAP_KHAC | 1091 | 1091 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| TBNH | 31594 | IMPORT | NHAP_DCNB | 1091 | 1218 | 0 | 127 | 0 | ĐẠT |
|  |  |  |  |  |  |  |  | thêm: E3-261029-DCGCC/QĐ-CDTKV1; E3B-261029-DCGCC/QĐ-CDTKV1; 405/QĐ-CDTNN; 387/QĐ-CDTNN; 388/QĐ-CDTNN; 389/QĐ-CDTNN; 390/QĐ-CDTNN; 359/QĐ-DTNN; 385/QĐ-DTNN; 336/QĐ-DTNN; 315/QĐ-DTNN; 35/QĐ-DTNN… |  |
| TBNH | 31594 | EXPORT | (rỗng) | 5715 | 5715 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BCKQ | 5579 | IMPORT | NHAP_DCGCC | 1091 | 1218 | 0 | 127 | 0 | ĐẠT |
|  |  |  |  |  |  |  |  | thêm: E3-261029-DCGCC/QĐ-CDTKV1; E3B-261029-DCGCC/QĐ-CDTKV1; 405/QĐ-CDTNN; 387/QĐ-CDTNN; 388/QĐ-CDTNN; 389/QĐ-CDTNN; 390/QĐ-CDTNN; 359/QĐ-DTNN; 385/QĐ-DTNN; 336/QĐ-DTNN; 315/QĐ-DTNN; 35/QĐ-DTNN… |  |
| BCKQ | 5579 | IMPORT | NHAP_TTIEP | 1091 | 1091 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BCKQ | 5579 | IMPORT | TruocNhapKho | 1091 | 1091 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BCKQ | 5579 | IMPORT | NHAP_CLKK_DK | 316 | 316 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BCKQ | 5579 | IMPORT | XUAT_XKHAC | 1091 | 1091 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BCKQ | 5579 | IMPORT | NHAP_DTHAU | 1091 | 1091 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BCKQ | 5579 | IMPORT | (rỗng) | 1091 | 1091 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BCKQ | 5579 | IMPORT | NHAP_CLKK_CUC | 316 | 316 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BCKQ | 5579 | IMPORT | NHAP_KHAC | 1091 | 1091 | 0 | 0 | 0 | ĐẠT (giống hệt) |
| BCKQ | 5579 | IMPORT | NHAP_DCNB | 1091 | 1218 | 0 | 127 | 0 | ĐẠT |
|  |  |  |  |  |  |  |  | thêm: E3-261029-DCGCC/QĐ-CDTKV1; E3B-261029-DCGCC/QĐ-CDTKV1; 405/QĐ-CDTNN; 387/QĐ-CDTNN; 388/QĐ-CDTNN; 389/QĐ-CDTNN; 390/QĐ-CDTNN; 359/QĐ-DTNN; 385/QĐ-DTNN; 336/QĐ-DTNN; 315/QĐ-DTNN; 35/QĐ-DTNN… |  |
| BCKQ | 5579 | EXPORT | (rỗng) | 1728 | 1728 | 0 | 0 | 0 | ĐẠT (giống hệt) |

Ca LỆCH: 0

Danh sách ĐCNB phải có 390/QĐ-CDTNN, 385/QĐ-DTNN, 315/QĐ-DTNN:
- BKCH|NHAP_DCGCC: 390/QĐ-CDTNN=có, 385/QĐ-DTNN=có, 315/QĐ-DTNN=có
- BKCH|NHAP_DCNB: 390/QĐ-CDTNN=có, 385/QĐ-DTNN=có, 315/QĐ-DTNN=có
- BBGN|NHAP_DCGCC: 390/QĐ-CDTNN=có, 385/QĐ-DTNN=có, 315/QĐ-DTNN=có
- BBGN|NHAP_DCNB: 390/QĐ-CDTNN=có, 385/QĐ-DTNN=có, 315/QĐ-DTNN=có
- BBXNKL|NHAP_DCGCC: 390/QĐ-CDTNN=có, 385/QĐ-DTNN=có, 315/QĐ-DTNN=có
- BBXNKL|NHAP_DCNB: 390/QĐ-CDTNN=có, 385/QĐ-DTNN=có, 315/QĐ-DTNN=có
- TBNH|NHAP_DCGCC: 390/QĐ-CDTNN=có, 385/QĐ-DTNN=có, 315/QĐ-DTNN=có
- TBNH|NHAP_DCNB: 390/QĐ-CDTNN=có, 385/QĐ-DTNN=có, 315/QĐ-DTNN=có
- BCKQ|NHAP_DCGCC: 390/QĐ-CDTNN=có, 385/QĐ-DTNN=có, 315/QĐ-DTNN=có
- BCKQ|NHAP_DCNB: 390/QĐ-CDTNN=có, 385/QĐ-DTNN=có, 315/QĐ-DTNN=có

Ghi chú: 32677, 27659, 5477 có EXISTS V_NH_LOCATION_SOURCE — QĐ Cục chỉ có dòng Đi (vd 388/QĐ-CDTNN) không hiện là đúng.

## 2. BBĐC 34462 (NH_SUM_RECONCILE_LINES_CONTRACT_QTY)
BBĐC ĐCNB trên DEV: 64

| id | số BB | TT | số QĐ lưu | số QĐ gốc cây | kho | cũ | mới (QĐ lưu) | mới (QĐ gốc) | ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| 19685 | BBDC/0807/2026/CC-HN | DaDuyet | E2E1117N-DK-muoi-dcnb-DCNBCC/QĐ-CCHN | E2E1117N-DK-muoi-dcnb-CUC/QĐ-CDTKV1 | 16 | null | null | 0 | CẦN GIẢI THÍCH |
| 19654 | BBDC/0805/2026/CC-HN | DaDuyet | E2E1117N-DK-lt-dcnb-DCNBCC/QĐ-CCHN | E2E1117N-DK-lt-dcnb-CUC/QĐ-CDTKV1 | 16 | null | null | 0 | CẦN GIẢI THÍCH |
| 17838 | BBDC/0778/2026/CC-HN | DaDuyet | E2E1114R2-DK-muoi-dcnb-DCNBCC/QĐ-CCHN | E2E1114R2-DK-muoi-dcnb-CUC/QĐ-CDTKV1 | 16 | null | null | 0 | CẦN GIẢI THÍCH |
| 17754 | BBDC/0775/2026/CC-HN | DaDuyet | E2E1114R2-DK-lt-dcnb-DCNBCC/QĐ-CCHN | E2E1114R2-DK-lt-dcnb-CUC/QĐ-CDTKV1 | 16 | null | null | 0 | CẦN GIẢI THÍCH |
| 16863 | BBDC/0764/2026/CC-HN | DaDuyet | E2E1114-FIX-lt-dcnb8-DCNBCC/QĐ-CCHN | E2E1114-FIX-lt-dcnb8-CUC/QĐ-CDTKV1 | 16 | null | null | 0 | CẦN GIẢI THÍCH |
| 16631 | BBDC/0719/2026/CC-HN | DaDuyet | E2E1114-DK-muoi-dcnb-DCNBCC/QĐ-CCHN | E2E1114-DK-muoi-dcnb-CUC/QĐ-CDTKV1 | 16 | null | null | 0 | CẦN GIẢI THÍCH |
| 16587 | BBDC/0715/2026/CC-HN | DaDuyet | E2E1114-DK-lt-dcnb-DCNBCC/QĐ-CCHN | E2E1114-DK-lt-dcnb-CUC/QĐ-CDTKV1 | 16 | null | null | 0 | CẦN GIẢI THÍCH |

Đã so 61 BBĐC (bỏ 3 vì thiếu kho hoặc số QĐ). Phân loại: {"cũ=mới=gốc (không rỗng)":5,"cũ rỗng, mới = 0 (QĐ giao NV có nhưng không có dòng hàng×kho)":21,"cả 3 rỗng":28,"khác (liệt kê)":7,"lỗi":0}
