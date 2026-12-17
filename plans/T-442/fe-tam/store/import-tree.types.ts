/** Kiểu + hàm thuần dùng chung của các lớp dựng cây tiến trình (xem `import-tree.store.ts`). */
import type { DecisionTreeBranch, DocStatus, ExecStatus, ImportBlockItem, ProcessTreeBadge, ProcessTreeNode, StocktakeStorehouse, TreeAction } from '../dto/process-tree.dto';
import { docBadge, execBadge } from '../process-tree.util';

/** Biến ngữ cảnh nhánh kiểm kê (BE): đã có QĐ xử lý chênh lệch Đã duyệt — bước BPMN gắn `treeWhen` này đứng sau QĐ đó. */
export const STOCKTAKE_RESOLUTION_KEY = 'STOCKTAKE_RESOLUTION_APPROVED';

/** Một bản ghi con của bước chứng từ (node 1.1, 1.2…). */
export interface DocRecord {
  /** Id node con. */
  id: string;
  /** null = vừa bấm "+", chưa lưu. */
  code: string | null;
  status: DocStatus | null;
  /** Bản ghi là Quyết định (vd QĐ nhập kho) — badge theo Trạng thái thực hiện. */
  exec: ExecStatus | null;
  recordId: string | null;
  /** Node không vòng đời văn bản (Nhập hàng vào kho): badge theo `progressStatus` BE suy từ serial. */
  progress?: ProcessTreeBadge | null;
  /** Mã `progressStatus` BE (Thông báo giao hàng: ChuaGui = Dự thảo · DaGui = Đã gửi) — badge node nhóm. */
  progressCode?: string | null;
  /** Bản của lần Kết thúc trước (nhánh đã mở lại) — chỉ tra cứu, không chiếm chỗ bản mới (vòng 27 R01). */
  previousRound?: boolean;
}

/** Quyết định / chứng từ API trả về cho nhánh — gắn vào bước theo mã loại chứng từ + Loại kiểm tra. */
export interface BranchRecord {
  docHeaderId: number;
  docNo: string | null;
  docTypeCode: string | null;
  inspectionKind: string | null;
  status: DocStatus | null;
  exec: ExecStatus | null;
  progress: ProcessTreeBadge | null;
  /** Mã `progressStatus` BE (Thông báo giao hàng: ChuaGui / DaGui). */
  progressCode?: string | null;
  /** Nhà kho của BB / BC kiểm kê (BE `docs[].storehouseId`) — gắn BC vào dòng nhà kho của nó. */
  storehouseId?: string | null;
  /** Bản của lần Kết thúc trước (BE `docs[].previousRound`) — chỉ tra cứu. */
  previousRound?: boolean;
}

export interface ImportTreeState {
  /** branchKey → số QĐ đầu nhánh vừa lập trong phiên (API chưa nạp lại). */
  giaoNv: Record<string, string>;
  /** id node bước → chứng từ lập trong phiên mà API chưa trả (vừa bấm "+", hoặc chưa khai liên kết DECISION). */
  docs: Record<string, DocRecord[]>;
  /** branchKey đã Kết thúc nhập hàng. */
  ended: Record<string, true>;
  /** Cây xuất: đang lập một QĐ mới từ "+" của node nhóm — hiện node QĐ chưa mã. */
  newDecision: boolean;
}

/** Thông tin nghiệp vụ đi kèm node — dùng khi xử lý thao tác, không hiển thị. */
export interface ImportNodeMeta {
  listStep?: boolean;
  parentId: string | null;
  branchKey: string | null;
  chiCuc: string | null;
  /** Số QĐ đầu nhánh (QĐ giao nhiệm vụ) — điền sẵn cho chứng từ trong nhánh. */
  giaoNvSo: string | null;
  /** Số văn bản mở nhánh — hồ sơ QLCL lập từ cây điền số này (khoá liên kết nhánh ↔ QLCL, vòng 15). */
  openingNo?: string | null;
  /** Nhập Điều chuyển nội bộ: số QĐ điền cho mọi chứng từ của nhánh trừ hồ sơ QLCL (gốc cây, hoặc số nhánh đang giữ). */
  transferNo?: string | null;
  stepKey: string;
  label: string;
  /** Mã DOC_TYPE mở khi bấm node: mã của QĐ (chuỗi), mã QĐ đầu nhánh (nhánh), mã khai trong BPMN (bước). */
  docTypeCode: string | null;
  /** Loại kiểm tra của bước thuộc nhóm `appliesWhen=INSPECTION_KIND=<mã>` — điền sẵn và khoá khi lập mới. */
  inspectionKind: string | null;
  hasRecord: boolean;
  /** DOC_HEADER_ID của bản ghi mà node đại diện (node "Kết thúc": QĐ đầu nhánh). */
  recordId: string | null;
  /** Id kho cấp Chi cục của nhánh — chỉ có ở node nhánh. */
  branchUnitId?: string | null;
  /** Node Chi cục chưa "Bắt đầu thực hiện nhập hàng" — "+" là nút Bắt đầu. */
  notStarted?: boolean;
  /** Nhánh chưa Bắt đầu được (BE: thiếu văn bản mở nhánh Đã duyệt) — "+" báo ngay, không mở popup xác nhận. */
  startBlocked?: string | null;
  /** Bước khai trong BPMN chỉ được lập sau mốc Kết thúc nhánh. */
  afterFinish?: boolean;
  /** Bước không có chuỗi ký (BPMN `noSignChain`, vd Nhập hàng vào kho) — không vòng đời văn bản, không Gửi duyệt. */
  noSignChain?: boolean;
  /** Node Chi cục chỉ đọc dưới QĐ Cục thay thế (Chi cục tiếp tục nhập trên nhánh QĐ cũ). */
  readOnlyBranch?: boolean;
  /**
   * Người đang xem không thao tác được nhánh (BE `branch.viewOnly`: người cấp Cục / Chi cục khác — R07 vòng 18): không Bắt đầu,
   * không ⊕ chứng từ, không Kết thúc; vẫn xem đủ nhánh.
   */
  viewOnly?: boolean;
  /**
   * Nhánh có mã nhánh lưu riêng (BE `branchKey`, chỉ chiều nhập — BA chốt vòng 8 Q3): ô Số QĐ của chứng từ trong nhánh tự
   * điền và KHOÁ; BE chặn đổi sang QĐ nhánh khác (`BRANCH_KEY_LOCK`).
   */
  decisionLocked?: boolean;
  /** Giá trị điền thêm khi lập mới từ node (vd nhà kho của dòng BC kiểm kê). */
  prefill?: Record<string, string>;
}

export interface ImportModel {
  nodes: ProcessTreeNode[];
  meta: Map<string, ImportNodeMeta>;
  /** DOC_HEADER_ID của Quyết định → id node của nó (node chuỗi / node nhánh). */
  decisionNodes: Map<string, string>;
}

export type BranchContext = Pick<
  ImportNodeMeta,
  'parentId' | 'branchKey' | 'chiCuc' | 'giaoNvSo' | 'openingNo' | 'transferNo' | 'decisionLocked' | 'viewOnly'
>;

/** Vị trí node bước trên cây. */
export interface DocSlot {
  id: string;
  level: number;
  circleText: string;
  /** Bước nằm trong nhóm (QLCL). */
  inGroup: boolean;
}

export const orEmpty = (map: Record<string, string> | undefined): Record<string, string> => map ?? {};

/** Lý do ⊕ loại `code` bị BE khoá (null = không khoá, nhánh đã Kết thúc, hoặc BE không gửi lý do). */
export function lockReasonOf(
  build: Pick<BranchBuild, 'lockedTypes' | 'lockedReasons'>,
  code: string,
  branchDone: boolean,
): string | null {
  return !branchDone && build.lockedTypes.has(code) ? (build.lockedReasons[code] ?? null) : null;
}

export const hintIf = (show: boolean, reason: string | null): string | null => (show ? reason : null);

/** ⊕ của node: bật khi thêm được và không khoá; khoá nghiệp vụ thì kèm lý do. */
export const addState = (
  open: boolean,
  addLocked: boolean,
  lockReason: string | null,
): { canAdd: boolean; addLockedReason: string | null } => ({
  canAdd: open && !addLocked,
  addLockedReason: hintIf(addLocked && open, lockReason),
});

/** Mã loại chứng từ của một bước (nhóm QLCL không có). */
export const docTypeOf = (item: ImportBlockItem | undefined): string | null =>
  item && item.type !== 'qlcl' ? item.docTypeCode : null;

/** Cờ chỉ xem của nhánh (BE chỉ gửi ở chiều nhập) đi kèm meta mọi node của nhánh. */
export const viewOnlyMeta = (branch: DecisionTreeBranch): { viewOnly?: true } => (branch.viewOnly ? { viewOnly: true } : {});

/** Dữ liệu chung của một nhánh khi dựng các node bước; `locked` = nhánh đã Kết thúc nhập hàng. */
export interface BranchBuild {
  state: ImportTreeState;
  locked: boolean;
  records: BranchRecord[];
  ctx: BranchContext;
  meta: Map<string, ImportNodeMeta>;
  /** Loại chứng từ BE đang khoá ⊕ trong nhánh (`branches[].lockedDocTypes`, vd BB kiểm kê khi đã có BC kiểm kê). */
  lockedTypes: ReadonlySet<string>;
  /** Mã lý do khoá của từng loại ở `lockedTypes` (`branches[].lockedReasons`) — để hiện thông báo khi ⊕ bị khoá. */
  lockedReasons: Readonly<Record<string, string>>;
  /** Nhà kho của nhánh kiểm kê (`branches[].stocktakeStorehouses`) — bước theo nhà kho tách mỗi nhà kho một dòng. */
  storehouses: StocktakeStorehouse[];
  /**
   * Nhánh Nhập chênh lệch kiểm kê chưa ⊕ ở QĐ xử lý (`importStarted === false`): QĐ xử lý Đã duyệt mang ⊕ "Bắt đầu thực hiện nhập
   * hàng", các bước nhập hàng (`treeWhen` có QĐ xử lý) chưa hiện.
   */
  awaitingImport?: boolean;
  /** Id QĐ xử lý chênh lệch BE chỉ làm đích ⊕ Bắt đầu (`startDocHeaderId`) — chỉ có khi `awaitingImport`. */
  startDecisionId?: number | null;
  /** Giá trị điền thêm khi lập mới từ node của build này. */
  prefill?: Record<string, string>;
  /** Bước Nhập hàng vào kho: mã loại chứng từ của bước liền trước (Phiếu nhập kho) — đếm phiếu chưa nhập serial. */
  serialVoucherType?: string | null;
}

export type PendingAdd =
  | { kind: 'giao-nv'; nodeId: string; branchKey: string }
  | { kind: 'doc'; stepId: string; nodeId: string }
  | { kind: 'qd-new' };

export const DOC_NO_KEYS: string[] = ['DOC_NO', 'docNo', 'soChungTu', 'soPhieu', 'soBienBan', 'soLenh'];
export const QD_NO_KEYS: string[] = ['DOC_NO', 'soQuyetDinh', 'soQdCapDonVi', 'docNo'];
export const EMPTY_STATE: ImportTreeState = { giaoNv: {}, docs: {}, ended: {}, newDecision: false };
export const NONE: TreeAction = { type: 'none' };

/** Số văn bản mở nhánh; nhánh không bắt buộc văn bản mở nhánh (kiểm kê, điều chuyển) mà chưa có thì QĐ sinh nhánh. */
export const openingNoOf = (headNo: string | null, headOptional: boolean, rootNo: string | null | undefined): string | null =>
  headNo || (headOptional ? rootNo || null : null);

/** Trạng thái thực hiện của BE → mã badge của cây. */
export const toExec = (status: string | null | undefined): ExecStatus => {
  if (status === 'HoanThanh') {
    return 'DaTH';
  }
  return status === 'DangThucHien' ? 'DangTH' : 'ChuaTH';
};

export const recordBadge = (rec: Pick<DocRecord, 'status' | 'exec' | 'progress'>): ProcessTreeBadge | null =>
  rec.progress ?? (rec.exec ? execBadge('import', rec.exec) : docBadge(rec.status));
