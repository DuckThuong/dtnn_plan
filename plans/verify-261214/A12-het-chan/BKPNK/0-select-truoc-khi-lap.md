# T-260 — SELECT trước khi lập (chỉ đọc, DEV)
## 1. HOLDERS (RoleScopeDao.java:62-70) cho điểm kho 90090 (ab27v1t1_t2_DK1, Chi cục 90089) => 0 dòng
SELECT u.USERNAME, MIN(a.LV) AS DIST FROM SYNC_USER u JOIN SYNC_POSITION p ON p.POSITION_ID=u.POSITION_ID
 JOIN WAREHOUSE_PERMISSION wp ON wp.USER_ID=u.KEYCLOAK_ID AND wp.STATUS=1 AND wp.CAN_VIEW=1
 JOIN (SELECT WAREHOUSE_ID, WH_LEVEL, NAME AS WH_NAME, LEVEL AS LV FROM WAREHOUSE START WITH WAREHOUSE_ID=90090
       CONNECT BY NOCYCLE PRIOR PARENT_ID=WAREHOUSE_ID AND (PRIOR WH_LEVEL IS NULL OR PRIOR WH_LEVEL<>'BRANCH')) a ON a.WAREHOUSE_ID=wp.WAREHOUSE_ID
 WHERE p.SIGN_ROLE='SITE_HEAD' AND p.STATUS=1 AND u.STATUS=1 GROUP BY u.USERNAME ORDER BY DIST,u.USERNAME;
KẾT QUẢ: rowCount = 0 (chạy 14/12/2026 qua mcp oracle DEV).

## 2. CC-KV3 (90055): chỉ có 1 điểm kho Vũ Thư (90056) — 1 Trưởng điểm kho (thuong_test) => không có điểm kho 0 người. Chuyển sang Chi cục khác theo chỉ đạo.
## 3. Vai: SYNC_POSITION POSITION_ID 19, 23 "Trưởng điểm kho" SIGN_ROLE=SITE_HEAD (BPMN BKPN_k2 signRole=SITE_HEAD scopeLevel=SITE).
## 4. Danh sách 144 điểm kho SITE: 0 người = nhiều (vd 90090, 100001...), có người = 113, 90056, 142, 117... (xem truy vấn trong phiên).
## 5. Ứng viên: Chi cục 90089 (ab27v1t1_t2_CC), nhánh 29924:90089, quy trình NHAP_LTM_KHAC, PNK 29985 (DaDuyet, chưa có BKPN), người lập cũ ab27v1t1_t2_cc (Thủ kho, quyền ở 90089/90090).
