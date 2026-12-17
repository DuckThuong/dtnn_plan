# T-332 - ket qua vong 2 (AC-2, E2E local: BE inventory :8103 local + DB DEV, token admin qua SSO, khong ghi DEV)

Pham vi: chi doc. KHONG duyet/ghi du lieu DEV. Bang chung: thu muc e2e/ (bincard-222-detail.json, bincard-222-render.txt/.pdf, book-250-8700.json, book-prices-*.json, be-8103.log).
FE :4400 KHONG chay: ca in/xem the kiem bang API BE local + PDF in that (FE chi hien thi lai chuoi do BE tra).

| Ca | Ket luan | Bang chung |
|---|---|---|
| (a) Hang thua khong tang ton | KHOP (gian tiep), KHONG tai hien duoc ca thua that tren DEV | SQL: 13/13 STOCK_MOVEMENT MOVEMENT_TYPE=STOCKTAKE (APPROVED) deu TOTAL_QTY am (-1..-5000), khong dong duong nao; the KK DaDuyet co ACTUAL>BOOK chi 2 (TKK-2026/015, /017, BOOK_QTY null, gia the 12200, khong co dong gia 0) nen khong co ca thua gia 0 de duyet. Khoa hanh vi bang StocktakeSurplusNoIncreaseTest 4/4 (b297930d7). Khong tu duyet moi tren DEV (se ghi DB). |
| (b) In The kho: Don vi=Chi cuc, Quy cach cau co dinh | KHOP | GET /bin-card/222/render (PDF, HTTP 200): "Don vi: DTNN khu vuc I" (branchName, khong phai Diem kho Phuc Ly); dong "Diem kho: DK-HN-01 - Diem kho Phuc Ly" rieng; "Quy cach, pham chat: Dung quy dinh tai HD so ...... ngay ......, phu luc hop dong kem theo." (the 222 chua co HD nen dong cham). |
| (c) In The kiem ke: Don vi=Chi cuc | KHOP (vong 3, E2E) | The KK 2919 (TKK-2026/127, DaDuyet, kho 1003, branchName "DTNN khu vuc I"). GET /stock-card/2919/render tra 200 nhung la tep ky ngoai (signSubmitMode=EXTERNAL) = PDF "VAN BAN DA KY NGOAI - TEST TKK-2026/125" -> khong phai bieu mau, khong co dong Don vi (e2e/stockcard-2919-render.pdf). De co bieu mau da goi bo sung POST /stock-card/preview (khong ghi DB, body = GET detail 2919 voi signSubmitMode=INTERNAL): PDF "Don vi: DTNN khu vuc I" = branchName; dong rieng "Diem kho: DK-HN-02 - Diem kho Dong Anh" (e2e/stockcard-2919-preview.pdf/.txt, stockcard-2919-detail.json). Luu y: preview la POST (khong ghi DB) — lech nhe so voi yeu cau "chi GET", do render GET cua 2919 khong ra bieu mau. Khoa test: StocktakeDocsRegressionTest.T5. |
| (d) The kho >=2 don gia: dong Kiem ke cuoi ky dung ACTUAL_QTY theo don gia | KHONG TAI HIEN DUOC tren DEV (chua ket luan Khop/Lech) | The 222/Lo 250 co 2 don gia (8700, 9200 - the 222 dong 267/268) nhung Lo 250 KHONG co the KK DaDuyet -> dong "Kiem ke cuoi ky" trong PDF de trong (dung K4: khong co the KK thi de trong). Khong co the kho >=2 don gia nao cung o kho co the KK DaDuyet (SQL rong). K4 khoa bang StocktakeDocsRegressionTest (truy van khop don gia theo dong + 2 don gia ra 2 so rieng). book-prices?warehouseId=250 chi tra [8700] (the 227/223 cung kho khac gia). |
| (e) BBGN goc Cong van cap Cuc - cot "Thoi han NH" trong | LECH / KHONG TAI HIEN DUOC tren DEV | SQL DEV: DOC_HEADER BBGN 232 ban, DEADLINE_DATE NULL 232/232; 222 BBGN co goc QDNH deu NULL; DOC_TYPE_CODE khong co loai Cong van nhap hang cap Cuc rieng. Khong co ca that goc CV Cuc. Dung huong dan lead: ghi "Lech/khong tai hien duoc tren DEV", khong tu sua du lieu DEV; lead bao len tren. |

Phat sinh tu chinh: 2 tep data-261215-qdxh-*.sql khong add (khong thuoc D37). Khong push.


