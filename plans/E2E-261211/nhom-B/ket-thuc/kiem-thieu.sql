-- E2E-261211 nhom B (T-224) - kiem-thieu.sql: DOI CHIEU "thieu chung tu" truoc khi bam Ket thuc. CHI DOC (SELECT), khong ghi.
-- Tham so: :BRANCH_KEY  (vd '29130:6' = nhanh QD 1161/QD-CC-HN ; '30798:90070' = nhanh QD 12/QD-CC-KV2)
-- Logic bam theo BE: DocExecutionStatusService.requireFinishableInPass -> DocVoucherSummaryGuard (PNK Da duyet phai nam trong
-- luoi VOUCHERS.IMPORT_VOUCHER_NO cua Bang ke BKPN Da duyet) va DocFinishCoverGuard (BBGN / BBDC Da duyet phu PNK).
-- GHI CHU: day la doi chieu o muc SO PHIEU. BE con gom theo bo (So HD x Diem kho x Hang) - xem popup de biet bo cu the.
-- Ma loai chung tu (PNK/BKPN/BBGN/BBDC) lay theo AP_DOMAIN IMPORT_BRANCH_RULE / receipt-doc-types; sua neu cau hinh khac.

-- (A) Chung tu trong nhanh theo loai + trang thai
SELECT DOC_TYPE_CODE, APPROVAL_STATUS, COUNT(*) SO_LUONG, LISTAGG(DOC_NO, ' | ') WITHIN GROUP (ORDER BY DOC_HEADER_ID) DANH_SACH
  FROM DOC_HEADER WHERE BRANCH_KEY = :BRANCH_KEY
 GROUP BY DOC_TYPE_CODE, APPROVAL_STATUS ORDER BY DOC_TYPE_CODE, APPROVAL_STATUS;

-- (B) Moi PNK Da duyet: da nam trong Bang ke PNK (BKPN) Da duyet chua?  TRONG_BKPN = 0  => BE bao "con thieu Bang ke"
SELECT p.DOC_HEADER_ID, p.DOC_NO PNK_NO,
       (SELECT COUNT(*) FROM DOC_HEADER b JOIN DOC_GRID_ATTR g ON g.DOC_HEADER_ID = b.DOC_HEADER_ID
         WHERE b.BRANCH_KEY = p.BRANCH_KEY AND b.DOC_TYPE_CODE = 'BKPN' AND b.APPROVAL_STATUS = 'DaDuyet'
           AND g.GRID_KEY = 'VOUCHERS' AND g.FIELD_KEY = 'IMPORT_VOUCHER_NO' AND g.VALUE = p.DOC_NO) TRONG_BKPN
  FROM DOC_HEADER p
 WHERE p.BRANCH_KEY = :BRANCH_KEY AND p.DOC_TYPE_CODE = 'PNK' AND p.APPROVAL_STATUS = 'DaDuyet'
 ORDER BY p.DOC_HEADER_ID;

-- (C) Co/thieu BKPN, BBGN, BBDC Da duyet (so luong) - nhanh co PNK Da duyet ma cot nao = 0 la thieu loai do
SELECT (SELECT COUNT(*) FROM DOC_HEADER WHERE BRANCH_KEY = :BRANCH_KEY AND DOC_TYPE_CODE = 'PNK'  AND APPROVAL_STATUS = 'DaDuyet') PNK_DA_DUYET,
       (SELECT COUNT(*) FROM DOC_HEADER WHERE BRANCH_KEY = :BRANCH_KEY AND DOC_TYPE_CODE = 'BKPN' AND APPROVAL_STATUS = 'DaDuyet') BKPN_DA_DUYET,
       (SELECT COUNT(*) FROM DOC_HEADER WHERE BRANCH_KEY = :BRANCH_KEY AND DOC_TYPE_CODE = 'BBGN' AND APPROVAL_STATUS = 'DaDuyet') BBGN_DA_DUYET,
       (SELECT COUNT(*) FROM DOC_HEADER WHERE BRANCH_KEY = :BRANCH_KEY AND DOC_TYPE_CODE = 'BBDC' AND APPROVAL_STATUS = 'DaDuyet') BBDC_DA_DUYET
  FROM DUAL;