/* ============================================================================
   HOAN TAC: DUA BAO CAO BM 07 KHU VUC XII VE TRANG THAI TRUOC KHI DUYET - 31/12/2026
   Nguoi lap : thuongtd6
   Di kem    : bm07-kv12-da-duyet-261231.sql
   Chay      : SIT. DBeaver: Ctrl+A roi Ctrl+Enter (KHONG dung Alt+X).

   Chi dung bao cao do script di kem da doi (UPDATED_BY = dau cua script, dang APPROVED).
     Ban da gui duyet (co luong ky) ve Cho duyet; ban chua gui ve Du thao.
   Xoa ban ghi tep do script tao; tep PDF tren kho file va so lieu bao cao giu nguyen.
   KHONG xoa bao cao. Chay lai: da hoan tac roi thi khong doi gi.
   ============================================================================ */
DECLARE
  c_tag   CONSTANT VARCHAR2(100) := 'thuongtd6-bm07-duyet-kv12-261231';
BEGIN
  FOR r IN (SELECT REPORT_INSTANCE_ID ID, PROCESS_INSTANCE_ID LUONG
              FROM REPORT_INSTANCE WHERE UPDATED_BY = c_tag AND APPROVAL_STATUS = 'APPROVED') LOOP
    DELETE FROM DOCUMENT_LINK WHERE OBJECT_TYPE = 'REPORT_INSTANCE' AND OBJECT_ID = r.ID AND CREATED_BY = c_tag;
    UPDATE REPORT_INSTANCE
       SET APPROVAL_STATUS    = CASE WHEN r.LUONG IS NULL THEN 'DRAFT' ELSE 'PENDING' END,
           SIGN_MODE          = CASE WHEN r.LUONG IS NULL THEN NULL ELSE SIGN_MODE END,
           APPROVED_USER_NAME = NULL,
           APPROVED_AT        = NULL,
           UPDATED_BY         = CREATED_BY,
           UPDATED_AT         = CAST(SYSTIMESTAMP AT TIME ZONE 'Asia/Ho_Chi_Minh' AS DATE)
     WHERE REPORT_INSTANCE_ID = r.ID;
  END LOOP;
  DELETE FROM DOCUMENT_FILE f
   WHERE f.UPLOADED_BY = c_tag
     AND NOT EXISTS (SELECT 1 FROM DOCUMENT_LINK l WHERE l.DOCUMENT_ID = f.DOCUMENT_ID);
  DELETE FROM DOCUMENT d
   WHERE d.CREATED_BY = c_tag AND d.DOCUMENT_TYPE = 'FILE_VERSION'
     AND NOT EXISTS (SELECT 1 FROM DOCUMENT_LINK l WHERE l.DOCUMENT_ID = d.DOCUMENT_ID)
     AND NOT EXISTS (SELECT 1 FROM DOCUMENT_FILE f WHERE f.DOCUMENT_ID = d.DOCUMENT_ID);
  COMMIT;
EXCEPTION
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE;
END;
