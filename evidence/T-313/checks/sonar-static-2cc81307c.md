# Rà Sonar TĨNH — commit 2cc81307c (phần Java)

> **Rà tĩnh THỦ CÔNG bằng mắt** theo các rule SonarQube Java phổ biến (bộ Sonar Way). **KHÔNG phải kết quả SonarQube server**, không chạy gradle / sonar-scanner. Mức độ ghi theo mức mặc định của rule trong Sonar Way (thang cũ Blocker/Critical/Major/Minor/Info) — [Unverified] với cấu hình Quality Profile thực tế của dự án.
>
> Lệnh: `git show --stat 2cc81307c`, `git show -U5 2cc81307c -- '*.java'`; đọc thêm nội dung đầy đủ của tệp tại commit (`git show 2cc81307c:<path>`) để kiểm import, hằng số, số lần lặp chuỗi. Chỉ xét DÒNG THÊM (+).

## 1. Tệp Java đã đổi (5 tệp, +137 / -0)

| Tệp | Loại | Dòng thêm |
|---|---|---|
| config-engine-service/src/main/java/vn/gov/gdsr/speccore/configengine/model/request/DocumentManagementFilterRequest.java | main | +7 (32–38) |
| config-engine-service/src/main/java/vn/gov/gdsr/speccore/configengine/service/impl/DocumentManagementServiceImpl.java | main | +38 (249–253, 256, 268–298) |
| config-engine-service/src/main/java/vn/gov/gdsr/speccore/configengine/specification/DocumentManagementSpecification.java | main | +18 (97–113) |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/service/impl/DocumentManagementServiceImplTest.java | test | +52 (216–267) |
| config-engine-service/src/test/java/vn/gov/gdsr/speccore/configengine/specification/DocumentManagementSpecificationIT.java | test | +22 (161–182) |

Số dòng tính theo nội dung tệp tại commit 2cc81307c.

## 2. Bảng phát hiện

Viết tắt: Svc = DocumentManagementServiceImpl.java, Spec = DocumentManagementSpecification.java, UT = DocumentManagementServiceImplTest.java, IT = DocumentManagementSpecificationIT.java.

| tệp:dòng | rule | mức | mô tả | dòng thêm hay có sẵn |
|---|---|---|---|---|
| Spec:111-112 | S1192 (gần ngưỡng) | Info | Chuỗi `"approvalStatus"` xuất hiện 2 lần trong tệp — DƯỚI ngưỡng 3 của S1192 nên Sonar không báo. Gợi ý: hằng `APPROVAL_STATUS` như `DOC_TYPE_CODE`. | thêm |
| IT:164-170 | S1192 | Info | `"DECISION_KIND"` lặp 5 lần trong test. [Unverified] S1192 trong SonarJava mặc định chỉ áp mã main, không áp test. Gợi ý dùng `DocumentManagementConstants.ATTR_DECISION_KIND` (đã import sẵn ở IT:3). | thêm |
| Svc:279-280 | (không có rule Sonar Way) | Info | `Set.of(NOT_STARTED, IN_PROGRESS, COMPLETED)` dựng lại mỗi lần gọi; có thể thành hằng `static final` như `UNISSUED_STATUSES`. Cùng cách viết với DocExecutionStatusService.java:399 (có sẵn). | thêm |
| Svc:286-292 | (không có rule Sonar — rủi ro thiết kế) | Info | [Inference] `headerRepository.findAll(candidatesSpec)` nạp TOÀN BỘ entity ứng viên không giới hạn, rồi `idIn(ids)` sinh `IN` chia lô 900 phần tử nối bằng OR. Khi lọc `ChuaThucHien` trên tập lớn: tốn bộ nhớ / thời gian dựng cây trạng thái, và số tham số bind có thể chạm giới hạn của Oracle / JDBC ([Unverified] giới hạn cụ thể của driver). Câu truy vấn trang + câu COUNT đều lặp lại `IN` này. Không phải lỗi Sonar; ghi lại để người duyệt cân nhắc. | thêm |
| Svc:297 | (S3358 không áp) | Info | Ternary `!needsExecutionStatus(h) \|\| computed == null ? … : …` — một tầng, không lồng nên KHÔNG vi phạm S3358; chỉ đọc hơi khó vì ưu tiên toán tử. | thêm |
| UT:231 | S3740 (không áp) | Info | `ArgumentCaptor.forClass(java.util.Collection.class)` gán sang `ArgumentCaptor<Collection<DocHeader>>` là unchecked; S3740 miễn class literal nên không báo. Cùng mẫu với UT:298, UT:367 (có sẵn). | thêm (mẫu có sẵn) |
| UT:231, UT:245 | S1942 (không thuộc Sonar Way) | Info | Dùng tên đầy đủ `java.util.Collection`, `jakarta.validation.ValidationException` thay vì import. Cùng mẫu với UT:131-134, UT:350 (có sẵn). | thêm (mẫu có sẵn) |
| UT:254-266 | (không phải rule) | Info | Unit test `searchAllAppliesNewFilters` đặt `loaiVanBan` nhưng repository là mock nên không kiểm được điều kiện DECISION_KIND; điều kiện này được kiểm bằng IT:161-171 (`loaiVanBan`). | thêm |

## 3. Đối chiếu từng rule trên các dòng thêm

| Rule | Kết quả | Căn cứ |
|---|---|---|
| S1192 chuỗi lặp ≥3 | Không vi phạm (main) | Svc: khoá message `"businessMinutes.search.execution.invalid"` chỉ 1 lần trong tệp; Spec: `"approvalStatus"` 2 lần. IT: xem bảng §2 (test). |
| S3776 cognitive complexity >15 | Không vi phạm | Ước lượng: `buildSpecification` ≈1, `baseSpecification` 0, `withExecutionStatus` ≈4 (if +1, `\|\|` +1, if +1, ternary +1), `displayedExecutionStatus` ≈2, `Spec.idIn` ≈3 (ternary trong lambda +1 lồng, `\|\|` +1), `Spec.executionTracked` 0. |
| S107 >7 tham số | Không vi phạm | Method mới tối đa 2 tham số. (Constructor Lombok 10 trường là có sẵn, Lombok sinh nên không bị báo.) |
| S1172 tham số không dùng | Không vi phạm | `baseSpecification(f, scope)`, `withExecutionStatus(base, wanted)`, `displayedExecutionStatus(h, computed)`, `idIn(ids)`, `executionTracked(unissuedStatuses)` — mọi tham số đều dùng. |
| S1481 / S1854 biến không dùng / gán chết | Không vi phạm | `scope`, `base`, `status`, `candidatesSpec`, `candidates`, `computed`, `ids` đều dùng. UT: `running/idle/draft/xuat/request/bad/filter/tracked` đều dùng. |
| S1488 biến cục bộ chỉ để return | Không vi phạm | `base` ở Svc:249 được truyền vào `withExecutionStatus`, không trả thẳng. |
| S2259 NPE | Không thấy | `f` không null ở cả 2 nơi gọi (Svc:109, Svc:133-134 tự tạo filter rỗng). `wanted` được kiểm null (Svc:275). `computed` là Map không null — `DocExecutionStatusService.statusesOf` luôn trả `HashMap` (DocExecutionStatusService.java:347-351). `ids == null` được kiểm ở Spec:99. |
| S1128 import không dùng | Không vi phạm | Commit không thêm import. Svc dùng `Set`, `Map`, `List`, `ValidationException` (đã import sẵn); UT dùng `anyCollection`, `never`, `assertThatThrownBy`, `PageImpl`, `Map` (đã import sẵn). |
| S125 code bị comment | Không vi phạm | Comment thêm (Svc:283, UT:232, IT:178) là câu mô tả, không phải code. |
| S1135 TODO | Không có | — |
| S2095 resource không đóng | Không áp | Không mở stream I/O / connection. |
| S3740 raw type | Không vi phạm | `any(Specification.class)`, `forClass(Collection.class)` là class literal (được miễn). |
| S1452 wildcard generic trả về | Không vi phạm | Kiểu trả về `Specification<DocHeader>`, `String`. |
| S2077 / S3649 SQL injection | Không vi phạm | Không nối chuỗi vào JPQL/native. Xem §4. |
| S1118 | Không áp | Lớp `DocumentManagementSpecification` đã có constructor private (Spec:31, có sẵn). |
| S5786 JUnit5 public modifier | Không vi phạm | Lớp và method test mới đều package-private. |
| S5960 assert trong code prod | Không vi phạm | Không có `assert`/AssertJ trong main. |
| S2699 test không assert | Không vi phạm | UT:218 (`assertThat … containsExactly` + verify), UT:240 (`assertThatThrownBy … hasMessage` + verify), UT:254 (`assertThat … isEmpty` + verify), IT:163, IT:175 đều có assert. |
| S5778 lambda assertThrows nhiều lời gọi | Không vi phạm | UT:245 lambda chỉ có `service.search(bad)`. |
| S1612 / S1602 lambda | Không vi phạm | Đã dùng method reference (`DocumentManagementServiceImpl::needsExecutionStatus`, `DocHeader::getDocHeaderId`); lambda ở Svc:290 cần biến `status`, `computed` nên không đổi được thành method ref; không có lambda bọc `{}` thừa. |
| S6204 Stream.toList | Không vi phạm | Dùng `.toList()` (Svc:288, 291). |
| S1066 gộp if | Không vi phạm | Hai `if` ở Svc:275 và Svc:279 tách nhau, không lồng. |
| S1126 return boolean | Không áp | — |
| S3358 ternary lồng | Không vi phạm | Svc:284-285, Svc:297, Spec:99-101 đều một tầng. |

## 4. Kiểm tra riêng: điều kiện lọc mới + phạm vi phân quyền dữ liệu

1. **Loại văn bản (DECISION_KIND)** — Svc:256 `DocumentManagementSpecification.attrEquals(ATTR_DECISION_KIND, f.getLoaiVanBan())`. `attrEquals` (Spec:134-138, có sẵn) dựng bằng Criteria API: `cb.equal(a.get("fieldKey"), fieldKey)` + `cb.equal(a.get("value"), value.trim())` trong subquery EXISTS ⇒ giá trị người dùng đi qua **tham số bind**, không nối chuỗi. `ATTR_DECISION_KIND` là hằng `"DECISION_KIND"` (DocumentManagementConstants.java:79). Giá trị trống ⇒ `cb.conjunction()` (không lọc).
2. **Trạng thái thực hiện** — Svc:274-293:
   - Đầu vào kiểm theo danh sách trắng `{ChuaThucHien, DangThucHien, HoanThanh}` (Svc:279-282), sai thì `ValidationException` với khoá message đã có ở messages.properties:363 / messages_vi.properties:376.
   - Giá trị người dùng KHÔNG đi vào SQL; SQL chỉ nhận `idIn(ids)` (Spec:98-102 → `valuesIn` → `field.in(list)`, Criteria API, bind) và `executionTracked(UNISSUED_STATUSES)` (Spec:108-113, `cb.equal` / `in` với hằng) ⇒ không có nối chuỗi.
3. **Phạm vi phân quyền dữ liệu**:
   - `scope` (= `unitAccess.visibleSpecification()`) vẫn được AND trong `baseSpecification` (Svc:254), y như trước commit.
   - Truy vấn ứng viên `findAll(candidatesSpec)` (Svc:286) dựng từ `base` (đã gồm `scope` + `isActive` + `inScope` + mọi bộ lọc khác) và chạy trong `buildSpecification`, được gọi từ `doSearch` / `doSearchAll`, vốn đã bọc trong `ownUnitScoped(...)` (Svc:96, Svc:105) ⇒ cờ `ownUnit` + rule đọc DOC_HEADER vẫn áp cho truy vấn này.
   - Kết quả cuối `base.and(idIn(ids))` (Svc:292) ⇒ luôn là tập con của `base`, không rộng hơn quyền.
   - [Unverified] Chưa chạy để xác nhận lúc chạy thật rằng rule `NH_READ_DOC_HEADER` gắn được vào truy vấn `findAll(Specification)` không phân trang — chỉ suy ra từ luồng gọi.

## 5. Kết luận

- Vấn đề theo rule Sonar Way trên dòng thêm: không có (Blocker 0, Critical 0, Major 0, Minor 0).
- Ghi chú Info (không phải vi phạm Sonar Way / dưới ngưỡng / chỉ ở test): 8 mục (§2), trong đó đáng cân nhắc nhất là rủi ro hiệu năng / giới hạn bind ở Svc:286-292.
- Đây là rà tĩnh thủ công, chưa đối chiếu với SonarQube server.

**Lỗi mới trên dòng thêm: 0 (Blocker/Critical: 0)**
