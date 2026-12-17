/** Kiểu dữ liệu của cây tiến trình nhập/xuất hàng. */
import type { Signal } from '@angular/core';
import type { DocType } from '@features/category/doc-type/dto/doc-type.dto';

export type ProcessTreeDirection = 'import' | 'export';

/** Mã trạng thái văn bản — khớp `AppConstants` của config-engine-service. */
export type DocStatus = 'DuThao' | 'ChoDuyet' | 'DaDuyet' | 'TuChoi' | 'DaHuy';

/** Trạng thái thực hiện của node Quyết định. */
export type ExecStatus = 'ChuaTH' | 'DangTH' | 'DaTH';

/** Màu vòng tròn số — khớp `wf-tree-circle--*` của prototype. */
export type ProcessTreeCircle = 'completed' | 'active' | 'pending' | 'inactive';

/** 5 trạng thái văn bản + 3 trạng thái thực hiện riêng của cây xuất. */
export type ProcessTreeBadgeTone =
  | 'approved'
  | 'pending'
  | 'draft'
  | 'rejected'
  | 'canceled'
  | 'exec-todo'
  | 'exec-doing'
  | 'exec-done';

export interface ProcessTreeBadge {
  labelKey: string;
  /** Nhãn BE trả sẵn (tên trạng thái theo AP_DOMAIN) — có thì hiện thẳng, không dịch `labelKey`. */
  label?: string;
  tone: ProcessTreeBadgeTone;
}

export type ProcessTreeNodeKind = 'decision' | 'branch' | 'group' | 'doc' | 'record' | 'end';

export interface ProcessTreeNode {
  /** Khoá ổn định qua các lần dựng lại cây. */
  id: string;
  kind: ProcessTreeNodeKind;
  level: number;
  /** Số hiển thị trong vòng tròn (thứ tự trong nhóm cha). */
  circleText: string;
  circle: ProcessTreeCircle;
  label: string;
  /**
   * Thứ tự bản của loại một bản / nhánh khi nhánh có nhiều bản (bản Hủy / Từ chối rồi lập bản thay, vd Báo cáo kết quả) — hiện
   * sau nhãn dạng "(lần n)". Không có ⇒ chỉ nhãn.
   */
  round?: number | null;
  /** Số chứng từ, hiện dạng `(code)`. */
  code: string | null;
  badge: ProcessTreeBadge | null;
  /** Quyết định quá hạn: gắn biểu tượng khóa ngay tại node. */
  overdue?: boolean;
  /** Bấm nhãn mở được màn chi tiết. */
  navigable: boolean;
  inactive: boolean;
  /** Node nhóm tài liệu: chữ xám khi chưa có bản ghi, chữ đỏ khi đã có. */
  docGroup: boolean;
  /** Node nhóm các bước (vd "Kiểm tra kho") đã có văn bản ở bước con ⇒ tô đậm như node chứng từ đã có bản ghi. */
  filled?: boolean;
  canAdd: boolean;
  /**
   * Không vẽ ⊕ dù `canAdd` (bấm node vẫn mở màn qua add) — node Nhập hàng vào kho: không phải chứng từ, bấm nhãn là vào màn
   * nhập serial; prototype không có ⊕ (system test 11/11).
   */
  addHidden?: boolean;
  /**
   * Mã lý do ⊕ đang bị khoá (`MINUTES_NOT_APPROVED`, `REPORT_HELD`, `STOREHOUSE_REPORTED`) — chỉ có khi lẽ ra thêm được
   * mà BE khoá; hiện ⊕ mờ kèm thông báo `processTree.lockReason.<mã>` (chi-cuc-bc-kk-de-xuat.md: "⊕ bị khóa kèm thông báo").
   */
  addLockedReason?: string | null;
  /** Tên thứ được thêm khi bấm "+" — hiện "Thêm mới {label}". */
  addTarget: string | null;
  collapsed: boolean;
  stepKey: string | null;
  children: ProcessTreeNode[];
}

/** Màn chi tiết cần mở sau một thao tác trên cây. */
export interface TreeOpenTarget {
  nodeId: string;
  stepKey: string;
  label: string;
  recordId: string | null;
  mode: 'view' | 'add';
  /** Flat process step before any decision exists: open its list, with no branch prefill or lock. */
  list?: boolean;
  /** Giá trị điền sẵn khi thêm mới (số QĐ cấp trên, số QĐ của nhánh…). */
  prefill: Record<string, string>;
  /** Nhánh đã Kết thúc — form chỉ xem. */
  locked: boolean;
  /** Node vừa bấm "+" (bước / Chi cục) — trang chứa ghi vào URL để F5 bấm lại đúng node. */
  addNodeId?: string | null;
  /** Mã DOC_TYPE của bước (cây nhập: theo BPMN) — có thì mở đúng biểu mẫu này, không dò theo tên bước. */
  docTypeCode?: string | null;
  /** Ô điền sẵn mà người dùng không được đổi khi lập mới (vd Loại kiểm tra của nhóm KTCL). */
  lockedFields?: string[];
  /**
   * Biên bản QLCL: ô mặc định (theo mã) mà cây đã điền / khoá Số QĐ của nhánh. Trang chứa chuyển sang ô của cờ
   * `QUALITY_POLICY.decisionField` khi đã nạp cấu hình (cây không có luật của chứng từ).
   */
  decisionField?: string | null;
  /** Bước BPMN không có chuỗi ký (`WfNode.noSignChain`, vd Nhập hàng vào kho) — màn chi tiết không Gửi duyệt. */
  noSignChain?: boolean;
  /**
   * Lập mới (chiều nhập): mã nhánh BE của node (`DecisionTreeBranch.branchKey`) — trang chứa gửi kèm khi tạo (`treeBranchKey`),
   * BE chỉ dùng khi không tự suy được mã nhánh (B17: BB bàn giao kho căn cứ QĐ giao chỉ tiêu).
   */
  branchKey?: string | null;
  /**
   * Lập mới biên bản QLCL của nhánh có từ 2 hợp đồng: danh sách chọn của ô (theo mã ô → các giá trị được chọn) chỉ gồm hợp đồng của
   * nhánh — ô Số hợp đồng không khoá, mặc định trống (md QLCL Tổng quan §5, PM-1830). Nhánh 0/1 hợp đồng ⇒ không có.
   */
  optionWhitelist?: Record<string, string[]>;
}

export type TreeAction =
  | { type: 'none' }
  | { type: 'open'; target: TreeOpenTarget }
  /**
   * `pending` = số chứng từ đang Chờ duyệt của nhánh — còn thì `allowed = false`, popup liệt kê cho người dùng. `pendingIds` cùng thứ
   * tự với `pending` (DOC_HEADER_ID) — popup chiều nhập bấm số chứng từ để mở đúng chứng từ trên cây.
   */
  | { type: 'end'; nodeId: string; allowed: boolean; branchLabel: string; pending: string[]; pendingIds?: number[] }
  /** Bấm node Kết thúc của nhánh xuất đã kết thúc — panel hỏi "Mở lại hồ sơ xuất hàng" rồi gọi BE. */
  | { type: 'reopen'; nodeId: string; branchLabel: string }
  /** Bấm node Kết thúc của nhánh nhập đã kết thúc — panel báo lại kèm lý do đã ghi (qd-nhap-hang.md:213). */
  | { type: 'ended'; nodeId: string; branchLabel: string }
  /** Chứng từ của nhánh chỉ lập được sau QĐ giao nhiệm vụ — panel báo, không mở form. */
  | { type: 'needGiaoNv'; branchLabel: string }
  /** "+" node Chi cục chưa bắt đầu (nhập) — panel hỏi xác nhận "Bắt đầu thực hiện nhập hàng" rồi gọi BE. */
  | { type: 'start'; nodeId: string; branchLabel: string }
  /** "+" node Chi cục chưa Bắt đầu được (thiếu văn bản mở nhánh Đã duyệt) — panel hiện thông báo BE, không mở popup. */
  | { type: 'startBlocked'; message: string };

/** Panel phát ra khi cần mở màn chứng từ của một bước — `docType = null` khi bước chưa gắn được DocType. */
export interface ProcessTreeOpenStep {
  target: TreeOpenTarget;
  docType: DocType | null;
}

/** Hợp đồng của store cây tiến trình (dùng chung cho chiều nhập và xuất). */
export interface ProcessTreeStore {
  readonly nodes: Signal<ProcessTreeNode[]>;
  readonly selectedId: Signal<string | null>;
  activate(nodeId: string): TreeAction;
  toggle(nodeId: string): void;
  add(nodeId: string): TreeAction;
  /** Lưu xong bản ghi đang mở — trả về màn đang mở sau khi cây cập nhật. */
  saved(values: Record<string, unknown> | null, recordId?: string | null): TreeOpenTarget | null;
  confirmEnd(nodeId: string): void;
}

// ==== Dựng cây từ BPMN + API decision-tree (nhập và xuất) ====

/** Bước chứng từ đọc từ BPMN (node có `docType`). */
export interface ImportStepItem {
  label: string;
  stepKey: string;
  docTypeCode: string;
  /** Loại kiểm tra theo `appliesWhen=INSPECTION_KIND=<mã>` của bước / nhóm chứa nó; null = không lọc. */
  inspectionKind: string | null;
  /** BPMN appliesWhen=BRANCH_FINISHED=true: lập sau mốc Kết thúc của nhánh. */
  afterFinish?: boolean;
  treeWhen?: string | null;
  /** Bước không có chuỗi ký (bpm `noSignChain`, vd NHVK): node không vòng đời văn bản, không Gửi duyệt. */
  noSignChain?: boolean;
}

export interface ImportDocItem extends ImportStepItem {
  type: 'doc';
}

/** Nhóm bước (GROUP không `docType` trong BPMN, vd Kiểm tra kho / KTCL…) — chỉ gom, không mở màn. */
export interface ImportQlclItem {
  type: 'qlcl';
  label: string;
  stepKey: string;
  children: ImportStepItem[];
  afterFinish?: boolean;
  treeWhen?: string | null;
}

export type ImportBlockItem = ImportDocItem | ImportQlclItem;

/** Phần cây nhập đọc từ BPMN của quy trình (`GET /bpm/read/flow-definition/{processKey}`). */
export interface ImportFlow {
  beforeBranch?: ImportStepItem[];
  /** Nhãn cấp theo mã QĐ (`treeLabel` / `label` của bước BPMN khai `docType` đó) — nhãn node chuỗi QĐ. */
  labelByDocType: Record<string, string>;
  /** GROUP `repeatSource=GRID:…` (vd Khu vực): mã QĐ đầu nhánh (QDGNVDK) và stepKey của nó. */
  branchDocType: string;
  branchStepKey: string;
  /** Nhánh chưa có QĐ đầu nhánh vẫn lập chứng từ được, dùng QĐ sinh nhánh (vd kiểm kê — chi-cuc-bb-kk.md:44). */
  branchHeadOptional: boolean;
  finishWhen?: string | null;
  /** Các bước dưới mỗi nhánh, theo thứ tự BPMN. */
  block: ImportBlockItem[];
}

/** Một Quyết định trong `GET /business-minutes/{id}/decision-tree`. */
export interface DecisionTreeNode {
  docHeaderId: number;
  docNo: string | null;
  docTypeCode: string | null;
  /** ChuaThucHien / DangThucHien / HoanThanh. */
  executionStatus: string | null;
  /** Trường động của Quyết định. */
  attrs: Record<string, string> | null;
  /** Mã trạng thái duyệt. */
  approvalStatus?: string | null;
  /** Tên trạng thái duyệt theo AP_DOMAIN APPROVE_STATUS. */
  approvalStatusName?: string | null;
  /** Hết hiệu lực (đã bị văn bản khác thay thế): node chỉ đọc, không mở màn, không Bắt đầu/Kết thúc. */
  expired?: boolean;
  /** Văn bản mở nhánh (đúng loại, căn cứ QĐ Cục của cây, Đơn vị ban hành = Chi cục của nhánh) — node Chi cục. */
  branchOpening?: boolean;
  /** Văn bản phụ đứng đầu nhánh, trước khối nhập kho (QĐ giao nhiệm vụ của nhánh điều chuyển nội bộ). */
  leading?: boolean;
  /** Mã nhánh lưu trên Quyết định (`DOC_HEADER.BRANCH_KEY`); null = không thuộc nhánh / dữ liệu cũ. */
  branchKey?: string | null;
}

/** Một nhà kho của nhánh kiểm kê (BA chốt vòng 8 Q32) — BC kiểm kê lập theo từng nhà kho. */
export interface StocktakeStorehouse {
  /** Giá trị ô Nhà kho trên BB kiểm kê (id kho). */
  storehouseId: string;
  storehouseName?: string | null;
  /** Mọi BB kiểm kê của nhà kho đã Đã duyệt — chỉ khi đó mới lập được BC kiểm kê của nhà kho. */
  minutesApproved?: boolean;
  /** Ngữ cảnh điều kiện RIÊNG của nhà kho (cùng khoá với `conditionContext` của nhánh) — so với `treeWhen` của bước. */
  conditionContext?: Record<string, string>;
  /**
   * Loại BC kiểm kê nhà kho đã có một bản còn hiệu lực (khác Từ chối / Đã hủy) — ẩn ⊕ loại đó ở dòng nhà kho (BA chốt vòng 8
   * Q32: một BC / nhà kho). BE trả khi bật luật nhánh `STOCKTAKE_ONE_REPORT_PER_STOREHOUSE`.
   */
  lockedDocTypes?: string[];
  /** Mã lý do khoá của từng loại ở `lockedDocTypes` (mã loại → mã lý do). */
  lockedReasons?: Record<string, string>;
}

/** Nhánh Chi cục — theo cột Chi cục trong lưới của Quyết định cuối chuỗi. */
export interface DecisionTreeBranch {
  branchUnitId: number | null;
  branchName: string | null;
  /** Quyết định đã lập cho nhánh (QĐ giao nhiệm vụ, QĐ nhập kho…) — phân biệt theo `docTypeCode`, không theo vị trí. */
  decisions: DecisionTreeNode[];
  /** Chứng từ đã lập của nhánh (liên kết DECISION tới Quyết định của nhánh) — gắn vào bước theo mã loại chứng từ. */
  docs?: DecisionTreeDoc[];
  ended: boolean;
  /** Xuất: nhánh quá hạn thực hiện (qua hết hạn hiệu lực mà chưa Kết thúc) — toàn nhánh chỉ xem (md §6.4, BR9a). */
  overdue?: boolean;
  /** Xuất: hạn hiệu lực ISO yyyy-MM-dd (gia hạn đã duyệt gần nhất, không thì Thời gian thực hiện đến ngày). */
  deadline?: string | null;
  /** Xuất: số ngày đã quá hạn. */
  overdueDays?: number;
  /** Nhánh nhập đã "Bắt đầu thực hiện nhập hàng" (BE); false = chỉ hiện node Chi cục với nút Bắt đầu. Xuất luôn true. */
  started?: boolean;
  /**
   * Phần NHẬP HÀNG của nhánh đã bắt đầu (BE). Nhánh khác = `started`. Nhánh Nhập chênh lệch kiểm kê (BA chốt vòng 72): `started`
   * = true ngay khi QĐ kiểm kê Đã duyệt (BB · BC kiểm kê hiện ngay), `importStarted` = false tới khi bấm ⊕ ở node QĐ xử lý chênh
   * lệch (`startDocHeaderId`). Vắng (BE cũ) ⇒ coi như `started`.
   */
  importStarted?: boolean;
  /** Lý do chưa Bắt đầu được (thiếu văn bản mở nhánh Đã duyệt); null = Bắt đầu được. */
  startBlockedReason?: string | null;
  /**
   * Id gọi `start-execution` cho nhánh (BE quyết, FE không suy): nhánh từ bảng phân bổ = QĐ sinh nhánh (gốc chứa nhánh);
   * QĐ Chi cục tự phát sinh = chính QĐ đó, kể cả khi căn cứ QĐ Cục trong `chain` (kiểm kê đột xuất theo Cục, ĐCNB nhận từ
   * Cục — 0-thiet-ke-tong-quan.md §4.3.2). Vắng (BE cũ) ⇒ suy như trước.
   */
  startDocHeaderId?: number | null;
  conditionContext?: Record<string, string>;
  supplementaryDecisions?: DecisionTreeNode[];
  /** Loại chứng từ không dành cho mặt hàng của nhánh (BE, vd BB kiểm tra độ kín ở nhánh Thóc / Muối) — ẩn bước. */
  hiddenDocTypes?: string[];
  /**
   * Thay QĐ Cục: Chi cục có cả ở bảng phân bổ của QĐ Cục cũ ⇒ dưới QĐ thay thế node Chi cục chỉ đọc (không ⊕ / Kết thúc),
   * Chi cục tiếp tục nhập trên nhánh của QĐ `continuedOnDocNo` (0-thiet-ke-tong-quan.md §4.3.2, BA chốt vòng 7).
   */
  readOnly?: boolean;
  /**
   * Người đang xem KHÔNG thao tác được nhánh (BE luật `BRANCH_ACTION_OWN_UNIT_ONLY`: người cấp Cục / Chi cục khác chỉ xem — R07
   * vòng 18): không Bắt đầu, không ⊕ chứng từ, không Kết thúc; nhánh vẫn hiện đủ chứng từ.
   */
  viewOnly?: boolean;
  continuedOnDocHeaderId?: number | null;
  continuedOnDocNo?: string | null;
  /**
   * Mã nhánh lưu riêng (`<id QĐ sinh nhánh>:<id Chi cục>`, BA chốt vòng 9 Q1) — chỉ chiều nhập; có thì ô Số QĐ của chứng từ
   * trong nhánh tự điền và khoá. null = BE chưa xác định (dùng cách ghép cũ).
   */
  branchKey?: string | null;
  /** Nhập Điều chuyển nội bộ: số QĐ gốc cây — Số QĐ của mọi chứng từ trong nhánh (§4.4.1). null / vắng = hình thức khác. */
  rootDecisionNo?: string | null;
  /**
   * Nhập Điều chuyển nội bộ: nhánh đang có chứng từ gắn số QĐ của chính nhánh thì giữ số này tới khi Kết thúc, thay
   * `rootDecisionNo`. null = dùng `rootDecisionNo`.
   */
  currentDecisionNo?: string | null;
  /** Loại chứng từ đang khoá ⊕ trong nhánh (vd BB kiểm kê khi đã có BC kiểm kê Chờ duyệt / Đã duyệt — vòng 8 Q9). */
  lockedDocTypes?: string[];
  /** Mã lý do khoá của từng loại ở `lockedDocTypes` (mã loại → mã lý do). */
  lockedReasons?: Record<string, string>;
  /** Nhánh kiểm kê: từng nhà kho đã có BB kiểm kê; rỗng = không phải nhánh kiểm kê. */
  stocktakeStorehouses?: StocktakeStorehouse[];
  /**
   * Nhập: hợp đồng mua bán của nhánh (BE, 0-thiet-ke-tong-quan.md §4.4.1). Đúng một số ⇒ biên bản QLCL lập từ cây tự điền + khoá;
   * nhiều số ⇒ người dùng chọn; rỗng / vắng (BE cũ) ⇒ suy theo chứng từ của nhánh.
   */
  contractNos?: string[];
}

export interface DecisionTreeDoc {
  docHeaderId: number;
  docNo: string | null;
  docTypeCode: string | null;
  approvalStatus: string | null;
  /** Loại kiểm tra (INSPECTION_KIND_LT: 0 trước / 1 sau khi nhập kho); null = chưa chọn. */
  inspectionKind?: string | null;
  /** Loại lập sau mốc Kết thúc (Báo cáo kết quả) — còn Chờ duyệt vẫn không chặn kết thúc. BE khai (`doc-execution.finish-exempt-doc-types`). */
  finishExempt?: boolean;
  /** Số hợp đồng ghi trên chứng từ (vd Lệnh nhập/xuất kho) — nguồn Số HĐ của nhánh khi lập biên bản QLCL. */
  contractNo?: string | null;
  /** Số phiếu (VOUCHER_NO) — Nhập hàng vào kho gắn với Phiếu nhập kho theo số này. */
  voucherNo?: string | null;
  /**
   * Trạng thái suy ra của node không vòng đời văn bản (Nhập hàng vào kho, md §4.3): `DangNhap` / `HoanThanh` / `HuyTheoPhieu` / `KhongApDung`;
   * có thì dùng thay `approvalStatus`. null = chứng từ thường.
   */
  progressStatus?: string | null;
  progressStatusName?: string | null;
  progressQty?: number | null;
  expectedQty?: number | null;
  /** Nhánh đã Kết thúc ⇒ không Hủy được chứng từ (chứng từ lập sau Kết thúc không khoá). */
  cancelLocked?: boolean;
  /**
   * Bản Đã duyệt của lần Kết thúc trước (nhánh đã mở lại do văn bản mở nhánh bị thay thế — BA chốt vòng 26 R03, vòng 27 R01):
   * chỉ tra cứu, không chiếm chỗ "một bản / lần Kết thúc" nên sau Kết thúc lần nữa vẫn lập mới bằng ⊕.
   */
  previousRound?: boolean;
  /** Mã nhánh lưu trên chứng từ; null = dữ liệu cũ chưa gán. */
  branchKey?: string | null;
  /** Nhà kho của BB / BC kiểm kê (cùng khoá `stocktakeStorehouses[].storehouseId`); null với chứng từ khác. */
  storehouseId?: string | null;
}

/** QĐ sinh nhánh khác cùng chuỗi thay thế (bản cũ / bản thay thế QĐ Cục) — gốc ngang cấp, bộ nhánh riêng. */
export interface DecisionTreePeerRoot {
  node: DecisionTreeNode;
  branches: DecisionTreeBranch[];
}

export interface DecisionTree {
  processKey?: string | null;
  /** Cấp cao nhất → Quyết định sinh nhánh (thường cấp Cục). Rỗng = QĐ Chi cục tự phát sinh đứng gốc (nhánh là chính nó). */
  chain: DecisionTreeNode[];
  branches: DecisionTreeBranch[];
  /**
   * Bản khác (Đã duyệt / Hết hiệu lực) của QĐ sinh nhánh: gốc ngang cấp với `chain[last]`, mỗi gốc nhánh riêng; FE sắp các gốc
   * theo `docHeaderId` (§4.3.2 "thay QĐ cấp Cục", BA chốt vòng 6). Rỗng / thiếu = QĐ chưa bị thay.
   */
  peerRoots?: DecisionTreePeerRoot[];
  /** Mã loại chứng từ lập sau mốc Kết thúc (cấu hình BE, vd BCKQ) — bước của chúng đứng sau node Kết thúc. */
  afterFinishDocTypes?: string[];
  /** Mã loại chứng từ lập nhiều bản trong một nhánh (cấu hình BE) — node nhóm N, bản ghi N.1…; loại khác một bản. */
  multiRecordDocTypes?: string[];
  /**
   * Mã loại chứng từ chỉ một bản còn hiệu lực mỗi nhánh (BE tính: xuất theo ACTION_POLICY `singleActiveRecord`, nhập theo AP_DOMAIN
   * `IMPORT_ONE_PER_BRANCH_DOC_TYPE`, vd BCKQ) — node hiện ⊕ lập bản thay thế khi bản duy nhất Từ chối / Đã hủy. Danh sách loại
   * chứng từ của cây không mang ACTION_POLICY nên không tự suy được.
   */
  singleActiveDocTypes?: string[];
  /**
   * Mã loại chứng từ Nhập hàng vào kho (BE đọc `DOC_EXECUTION_CONFIG.serial-progress.doc-types`) — node nhóm serial theo Phiếu
   * nhập kho; không gõ cứng mã chứng từ ở FE (05-thuongtd6 #62).
   */
  serialReceiptDocTypes?: string[];
  /** Loại văn bản QĐ giao nhiệm vụ (BE `import-tree.assign-decision-kinds`) — chứng từ của nhánh ưu tiên lấy số (§4.4.1). */
  assignDecisionKinds?: string[];
  /** Loại văn bản mở nhánh tương đương QĐ giao NV nhưng không phải QĐ giao NV (Công văn nhập hàng — BE `IMPORT_BRANCH_KIND_GROUP`). */
  letterOpeningKinds?: string[];
  /** Loại văn bản QĐ nhập kho (BE `import-tree.stock-decision-kinds`) — Số QĐ nhập của biên bản QLCL lập trên cây. */
  stockDecisionKinds?: string[];
  /** Id văn bản cao nhất của chuỗi (đi ngược liên kết DECISION từ chứng từ mở). */
  rootDocHeaderId?: number | null;
  /**
   * Khoá cây của BE: hai chứng từ cùng `treeKey` ⇒ cùng một cây. Dạng `<mô hình>:<id>,…` (`GRID:`, `SELF:`, `BASIS:`…) — chỉ
   * để so bằng / đọc tiền tố mô hình.
   */
  treeKey?: string | null;
  /**
   * Ký liên Chi cục (vòng 31 Q6): người ký thuộc Chi cục khác mở chứng từ cần duyệt — BE chỉ trả nhánh chứa đúng chứng từ đó;
   * cây chỉ hiện node chứng từ ấy (chỉ đọc, không ⊕).
   */
  signerOnly?: boolean;
}

/** Mặt hàng nhập thiếu so với chỉ tiêu Cục giao — BE `GET finish-execution/check`. */
export interface FinishShortfall {
  goodsId: number;
  goodsName: string;
  uom: string | null;
  quota: number;
  imported: number;
  missing: number;
}

/** Đối chiếu chỉ tiêu trước khi Kết thúc nhập hàng; `shortfalls` rỗng = nhập đủ hoặc nhánh không có chỉ tiêu. */
export interface FinishCheck {
  shortfalls: FinishShortfall[];
  /** Lý do không nhập đủ đã ghi (nhánh đã kết thúc trước đó). */
  reason: string | null;
  /**
   * Chiều nhập: câu BE sẽ trả nếu Kết thúc ngay (còn Dự thảo / Chờ duyệt, NHVK Đang nhập, thiếu BC kiểm kê… — luật bật theo
   * cấu hình BE); có thì popup hiện câu này, không cho Xác nhận. null / vắng = Kết thúc được.
   */
  blockedReason?: string | null;
  /**
   * Chiều nhập, khi bị chặn: chứng từ chặn Kết thúc theo trạng thái (Chờ duyệt, Dự thảo) — popup hiện bảng mẫu tester [END-NH].
   * Rỗng / vắng (BE cũ) ⇒ popup hiện nguyên `blockedReason`.
   */
  openDocs?: FinishOpenDoc[] | null;
  /**
   * Chiều nhập, khi bị chặn vì THIẾU chứng từ tổng hợp Đã duyệt (Bảng kê phiếu nhập kho, Biên bản đối chiếu, BB giao nhận theo lô…):
   * loại chứng từ + từng phạm vi còn thiếu — popup hiện dạng chung như mẫu tester (DTNN_2026_PM-1987). Vắng ⇒ `blockedReason`.
   */
  missingDocs?: FinishMissingDocs | null;
}

/** Chứng từ tổng hợp còn thiếu (BE `DocFinishCheckDto.MissingDocs`): mỗi phạm vi một dòng, vd "HĐ X – Điểm kho Y – Muối". */
export interface FinishMissingDocs {
  docTypeCode: string | null;
  docTypeName: string | null;
  items: string[];
}

/** Một chứng từ chặn Kết thúc nhập hàng theo trạng thái (BE `DocFinishCheckDto.OpenDoc`). */
export interface FinishOpenDoc {
  docHeaderId: number;
  docNo: string | null;
  docTypeCode: string | null;
  /** Mã APPROVAL_STATUS nguyên gốc (DuThao, ChoDuyet, ChoDuyetKTV…). */
  approvalStatus: string | null;
}

/** Dòng chứng từ chặn Kết thúc đã dựng cho popup: "Tên loại: Số chứng từ", id, trạng thái đã quy mã. */
export interface FinishBlockingRow {
  label: string;
  id: number;
  status: DocStatus | null;
}
