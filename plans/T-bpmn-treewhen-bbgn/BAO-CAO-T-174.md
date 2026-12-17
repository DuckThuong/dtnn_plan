# T-175 (T-174a) — thêm treeWhen cho sp_BBGN + grp_KTCL_SAU2 (CLKK_DK / CLKK_CUC)

Không deploy, không ghi DEV (chỉ SELECT/đọc BLOB để lấy bản gốc). SHA12 = 12 ký tự đầu SHA-256 (chữ thường).

## Bản gốc → bản mới
| Tệp | Gốc | SHA12 gốc | SHA12 mới | Tệp mới |
|---|---|---|---|---|
| NHAP_LTM_CLKK_DK | DEV v48 (ACT_RE_PROCDEF max=48, DEPLOYMENT_ID_ a8c479c9-f477-11f1-991c-0242ac140006; tải lại bằng Java, khớp `plans/T-131-bpmn-gop/NHAP_LTM_CLKK_DK.bpmn`) | af6761a948d8 | **ca43319cad60** | plans/T-175-treewhen/NHAP_LTM_CLKK_DK.bpmn |
| NHAP_LTM_CLKK_CUC | v29 = bản T-151/T-168 (`plans/T-151-bpmn-cuc/`; DEV hiện mới tới v28 = 40f4ef4ccc08, v29 chưa deploy) | 5dca297d92a7 | **2e320b082e22** | plans/T-175-treewhen/NHAP_LTM_CLKK_CUC.bpmn |

Bản gốc nằm ở `plans/T-175-treewhen/goc/` để đối chiếu.

## Diff theo id (so XML từng phần tử, `so-id.ps1`)
Mỗi tệp: số id không đổi (DK 868 = 868; CUC 826 = 826), 0 id thêm/bớt, 0 id trùng. Đúng **2 id đổi**, mỗi id chỉ **thêm 1 property**, không mất property nào, thuộc tính/text không đổi:

| id | property thêm |
|---|---|
| sp_BBGN | `treeWhen` = `STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_RESOLUTION_APPROVED='true'` |
| grp_KTCL_SAU2 | `treeWhen` = `STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_RESOLUTION_APPROVED='true'` |

Diff theo dòng văn bản: đúng 2 dòng thêm mỗi tệp. Định dạng giữ nguyên bản gốc (LF, không BOM, thụt lề, kiểu ` />`).

## Lý do giá trị treeWhen
- Nhánh Nhập chênh lệch kiểm kê: khối (K) gồm KT3 · BB giao nhận · BB đối chiếu chỉ sinh khi có chênh lệch và QĐ xử lý đã duyệt (docs `0-thiet-ke-tong-quan.md` TQ:246-252, 277-278).
- Cùng giá trị với các nút anh em đã có: `grp_KTCL_SAU`, `sp_BBDC`, `sp_BBXNKL`, `sp_BBNDK_CL`… (DK/CUC).
- Các hình thức khác không có biến STOCKTAKE_* nên không bị ảnh hưởng.

## sp_BBKTDK: KHÔNG thêm treeWhen
Là con của `grp_KTCL_SAU2`; các nhóm khác (grp_KTCL_SAU, grp_KTCL_TRUOC) chỉ gắn treeWhen ở nhóm, con không có → treeWhen ở nhóm cha đủ.

## AC-2 — tệp repo category-service
`code/backend/category-service/src/main/resources/db/nhap-hang-md-20261021/workflows/NHAP_LTM_CLKK_DK.bpmn` = ca43319cad60 và `NHAP_LTM_CLKK_CUC.bpmn` = 2e320b082e22 — byte-identical với bản mới (đã kiểm hash).

## Lưu ý cho LEAD
- DEV: DK v48 = bản gốc ở trên; CUC DEV v28 (40f4ef4ccc08) chưa có T-151/treeWhen — bản mới của CUC đã gồm T-151 + BBGN + treeWhen, deploy thành v29.
- Trước khi deploy phải SELECT lại max VERSION_; khác (DK 48 / CUC 28) thì dừng và gộp lại.
- Repo working tree của 6 tệp workflows đang `M` (T-164/T-165/T-168 chưa commit); T-175 chỉ ghi đè 2 tệp CLKK. Git cảnh báo LF→CRLF khi commit (autocrlf) — tệp DEV là LF.

## git diff --no-index (rút gọn -U1)

### DK
```diff
diff --git a/goc/NHAP_LTM_CLKK_DK.v48.bpmn b/NHAP_LTM_CLKK_DK.bpmn
index d743e91..030c353 100644
--- a/goc/NHAP_LTM_CLKK_DK.v48.bpmn
+++ b/NHAP_LTM_CLKK_DK.bpmn
@@ -975,2 +975,3 @@
             <flowable:property name="treeLabel" value="BB giao nhận" />
+            <flowable:property name="treeWhen" value="STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_RESOLUTION_APPROVED='true'" />
           </flowable:properties>
@@ -1024,2 +1025,3 @@
             <flowable:property name="appliesWhen" value="INSPECTION_KIND=1" />
+            <flowable:property name="treeWhen" value="STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_RESOLUTION_APPROVED='true'" />
           </flowable:properties>
```
### CUC
```diff
diff --git a/goc/NHAP_LTM_CLKK_CUC.v29-T151.bpmn b/NHAP_LTM_CLKK_CUC.bpmn
index faf5939..feb397b 100644
--- a/goc/NHAP_LTM_CLKK_CUC.v29-T151.bpmn
+++ b/NHAP_LTM_CLKK_CUC.bpmn
@@ -984,2 +984,3 @@
               <flowable:property name="treeLabel" value="BB giao nhận" />
+              <flowable:property name="treeWhen" value="STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_RESOLUTION_APPROVED='true'" />
             </flowable:properties>
@@ -1033,2 +1034,3 @@
               <flowable:property name="appliesWhen" value="INSPECTION_KIND=1" />
+              <flowable:property name="treeWhen" value="STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_RESOLUTION_APPROVED='true'" />
             </flowable:properties>
```