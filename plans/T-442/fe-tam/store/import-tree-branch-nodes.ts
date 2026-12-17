import { IMPORT_DECISION_KIND_FIELD } from '../constants/import-tree.const';
import type { DecisionTreeBranch, ExecStatus, ImportBlockItem, ImportFlow, ProcessTreeBadge, ProcessTreeNode } from '../dto/process-tree.dto';
import { branchConditionMatches, circleFromBadge, execBadge, hasDocRecord, makeNode, markAfterFinish, visibleBranchBlock, type TreeRoot } from '../process-tree.util';
import { docTypeOf, openingNoOf, orEmpty, toExec, viewOnlyMeta, type BranchBuild, type BranchContext, type DocSlot, type ImportNodeMeta, type ImportTreeState } from './import-tree.types';
import { ImportTreeBranchExtras } from './import-tree-branch-extras';

/** Nhập Điều chuyển nội bộ: số nhánh đang giữ, không có thì số QĐ gốc cây; null = hình thức khác (BE không gửi hai số này). */
const transferNoOf = (branch: DecisionTreeBranch): string | null => branch.currentDecisionNo || branch.rootDecisionNo || null;

/** Dựng node nhánh Chi cục và các bước con của nhánh. */
export abstract class ImportTreeBranchNodes extends ImportTreeBranchExtras {
  protected buildBranch(
    branch: DecisionTreeBranch,
    slot: { id: string; top: number; root: TreeRoot },
    flow: ImportFlow,
    state: ImportTreeState,
    meta: Map<string, ImportNodeMeta>,
  ): ProcessTreeNode {
    const { id, top, root } = slot;
    const name = branch.branchName || (branch.branchUnitId ? `Chi cục #${branch.branchUnitId}` : '');
    const branchKey = this.branchKey(branch, root);
    const importTree = this.direction() === 'import';
    if (importTree && (branch.started === false || branch.readOnly)) {
      return this.notStartedBranch(branch, { id, top, name, branchKey, rootStatus: root.node?.executionStatus }, flow, meta);
    }
    const stocktake = this.stocktakeOf(branch, flow, importTree);
    // Bỏ bản Hết hiệu lực — văn bản mở nhánh là bản đang hiệu lực
    const current = branch.decisions.filter((d) => !d.expired);
    const head = this.branchHead(current, flow);
    const nodeLabel = this.direction() === 'export' ? this.exportDecisionLabel(head?.attrs, name) : name;
    const headNo = state.giaoNv[branchKey] || head?.docNo || null;
    if (!importTree && branch.started === false && head) {
      return this.unopenedExportBranch(branch, head, { id, top, name, branchKey, label: nodeLabel }, flow, meta);
    }
    // Chứng từ lấy số QĐ giao nhiệm vụ của nhánh nếu có, không thì QĐ đầu nhánh; nhánh không bắt buộc QĐ đầu nhánh (kiểm kê,
    // điều chuyển) mà Chi cục chưa ra QĐ riêng thì QĐ sinh nhánh. Nhập Điều chuyển nội bộ: số QĐ gốc cây, không lấy QĐ giao NV
    // (md §4.4.1); riêng hồ sơ QLCL vẫn theo văn bản mở nhánh (`openingNo`)
    const transferNo = importTree ? transferNoOf(branch) : null;
    const assignNo = this.assignDecisionNo(branch, current, importTree);
    const openingNo = openingNoOf(headNo, flow.branchHeadOptional, root.node?.docNo);
    const giaoNv = transferNo ?? (assignNo || openingNo);
    const done = !!state.ended[branchKey];
    // Xuất: nhánh quá hạn chỉ xem toàn bộ (BR9b) — mất ⊕, form khoá, node QĐ gắn 🔒
    const overdue = !importTree && !!branch.overdue && !done;
    const exec = this.branchExec(importTree, !!stocktake, head?.executionStatus, root);
    const shownExec = done ? ('DaTH' as const) : exec;
    const badge: ProcessTreeBadge = overdue
      ? { labelKey: 'processTree.overdue.badge', tone: 'rejected' }
      : execBadge('import', shownExec);
    // Nhập: "+" ở node Chi cục chỉ là nút Bắt đầu — đã bắt đầu thì không còn "+", QĐ giao nhiệm vụ lập ở màn Quản lý
    // văn bản rồi tự gắn vào nhánh (prototype lt-dau-thau-workflow-common.js:1337-1344). Xuất: "+" lập QĐ đầu nhánh
    const canAdd = !(importTree || headNo || done || overdue || branch.viewOnly);
    const headRecordId = head ? String(head.docHeaderId) : null;
    const branchCtx: BranchContext = {
      parentId: id,
      branchKey,
      chiCuc: name,
      giaoNvSo: giaoNv,
      openingNo,
      transferNo,
      ...(importTree && branch.branchKey?.trim() ? { decisionLocked: true } : {}),
      ...viewOnlyMeta(branch),
    };
    const build: BranchBuild = {
      state,
      // viewOnly (R07): người cấp Cục / Chi cục khác chỉ xem ⇒ khoá mọi ⊕ của nhánh như nhánh đã Kết thúc
      locked: done || overdue || !!branch.viewOnly,
      records: this.branchRecords(branch, done),
      ctx: branchCtx,
      meta,
      lockedTypes: new Set(branch.lockedDocTypes ?? []),
      lockedReasons: orEmpty(branch.lockedReasons),
      storehouses: branch.stocktakeStorehouses ?? [],
      ...stocktake?.awaiting,
    };

    const children = this.buildBranchChildren(branch, id, flow, build, done, headRecordId, stocktake?.resolutionNo ?? null);

    meta.set(id, {
      parentId: null,
      branchKey,
      chiCuc: name,
      giaoNvSo: headNo,
      stepKey: flow.branchStepKey,
      label: name,
      docTypeCode: flow.branchDocType,
      inspectionKind: null,
      hasRecord: !!headNo,
      recordId: headRecordId,
      branchUnitId: branch.branchUnitId != null ? String(branch.branchUnitId) : null,
      ...viewOnlyMeta(branch),
    });
    return makeNode({
      id,
      kind: 'branch',
      level: 0,
      circleText: String(top),
      circle: circleFromBadge(badge) ?? 'active',
      label: nodeLabel,
      code: headNo,
      badge,
      ...(overdue ? { overdue: true } : {}),
      navigable: !!headNo,
      docGroup: canAdd,
      canAdd,
      addTarget: this.docTypeName(flow.branchDocType),
      stepKey: flow.branchStepKey,
      children,
    });
  }

  /**
   * Nhánh Nhập chênh lệch kiểm kê (BE T-151): QĐ kiểm kê mở BB · BC kiểm kê, QĐ xử lý chênh lệch mở phần nhập hàng. null = nhánh
   * khác (giữ nguyên hành vi). `awaiting` = chưa ⊕ ở QĐ xử lý (`importStarted === false`).
   */
  protected stocktakeOf(
    branch: DecisionTreeBranch,
    flow: ImportFlow,
    importTree: boolean,
  ): { resolutionNo: string | null; awaiting: Pick<BranchBuild, 'awaitingImport' | 'startDecisionId'> } | null {
    if (!(importTree && this.isStocktakeFlow(flow))) {
      return null;
    }
    return {
      resolutionNo: this.resolutionDecision(branch)?.docNo ?? null,
      awaiting:
        branch.importStarted === false ? { awaitingImport: true, startDecisionId: branch.startDocHeaderId ?? null } : {},
    };
  }

  /**
   * Trạng thái node nhánh. Nhập: nhánh đã bắt đầu là Đang thực hiện (0-thiet-ke-tong-quan.md §4.3.1); xuất theo QĐ đầu nhánh.
   * Nhánh kiểm kê: Trạng thái thực hiện BE của QĐ kiểm kê — QĐ riêng của Chi cục, không có thì gốc cây (Đang thực hiện từ BB
   * kiểm kê đầu tiên — TQ:404, 411, vòng 74–75).
   */
  protected branchExec(importTree: boolean, stocktake: boolean, headStatus: string | null | undefined, root: TreeRoot): ExecStatus {
    if (stocktake) {
      return toExec(headStatus ?? root.node?.executionStatus);
    }
    return importTree ? 'DangTH' : toExec(headStatus);
  }

  protected buildBranchChildren(
    branch: DecisionTreeBranch,
    id: string,
    flow: ImportFlow,
    build: BranchBuild,
    done: boolean,
    headRecordId: string | null,
    resolutionNo: string | null = null,
  ): ProcessTreeNode[] {
    const children: ProcessTreeNode[] = branch.decisions
      .filter((d) => d.expired)
      .map((d) =>
        this.expiredNode(d, {
          id: `${id}-expired-${d.docHeaderId}`,
          level: 1,
          circleText: '',
          label: d.attrs?.[IMPORT_DECISION_KIND_FIELD] || (d.docTypeCode && flow.labelByDocType[d.docTypeCode]) || '',
        }),
      );

    const context = branch.conditionContext ?? {};
    // Nhánh kiểm kê chưa ⊕ ở QĐ xử lý: bước nhập hàng (sau QĐ xử lý) chưa hiện. Có QĐ xử lý chờ ⊕ thì ẩn cả bước lập sau Kết thúc
    // của phần nhập hàng (Báo cáo kết quả) — phần nhập hàng "khối K · Bảng kê PNK · Kết thúc · Báo cáo kết quả" chỉ sinh sau ⊕
    // (0-thiet-ke-tong-quan.md:138, 487; BA chốt vòng 70, 72). Ca chỉ hàng thừa (không QĐ xử lý ⇒ không đích ⊕) giữ Kết thúc →
    // Báo cáo kết quả (vòng 42 Q6, 73, 76 R01)
    const awaitingStart = !!build.awaitingImport && build.startDecisionId != null;
    const block = this.branchBlock(flow, context, branch.hiddenDocTypes ?? []).filter(
      (item) => !(this.isResolutionStep(item) && (awaitingStart || (build.awaitingImport && !item.afterFinish))),
    );
    const beforeFinish = block.filter((item) => !item.afterFinish);
    const afterFinish = block.filter((item) => item.afterFinish);
    // Chứng từ nhập hàng của nhánh kiểm kê (cả hồ sơ QLCL, BC kết quả): Số QĐ = QĐ xử lý chênh lệch; BB · BC kiểm kê giữ QĐ
    // kiểm kê (TQ:212, 332, 533, 557)
    const buildOf = (item: ImportBlockItem): BranchBuild =>
      resolutionNo && this.isResolutionStep(item)
        ? { ...build, ctx: { ...build.ctx, giaoNvSo: resolutionNo, openingNo: resolutionNo } }
        : build;

    beforeFinish.forEach((item, bi) => {
      const base = buildOf(item);
      const itemBuild = this.isSerialReceiptDocType(docTypeOf(item))
        ? { ...base, serialVoucherType: docTypeOf(beforeFinish[bi - 1]) }
        : base;
      this.appendBranchStepItem(children, item, String(bi + 1), id, itemBuild, done);
    });

    this.appendSupplementaryDecisions(branch, id, flow, build, children);

    // Kết thúc nằm trước các bước hậu kỳ được khai bằng BRANCH_FINISHED=true trong BPMN. Nhánh kiểm kê có QĐ xử lý chờ ⊕:
    // chưa Kết thúc được (phần nhập hàng chưa bắt đầu)
    const end = this.endNode();
    const endId = `${id}-ket-thuc`;
    if (!awaitingStart && branchConditionMatches(flow.finishWhen, context)) {
      children.push(
        makeNode({
          id: endId,
          kind: 'end',
          level: 1,
          circleText: String(beforeFinish.length + 1),
          circle: done ? 'completed' : 'active',
          label: end.label,
          badge: done ? execBadge('import', 'DaTH') : null,
          navigable: true,
          stepKey: end.stepKey,
        }),
      );
    }
    build.meta.set(endId, {
      ...build.ctx,
      stepKey: end.stepKey,
      label: end.label,
      docTypeCode: null,
      inspectionKind: null,
      hasRecord: false,
      recordId: headRecordId,
    });

    afterFinish.forEach((item, index) => {
      this.appendBranchStepItem(children, item, String(beforeFinish.length + 1 + index), id, buildOf(item), done);
    });
    children.forEach((child, index) => {
      this.renumber(child, String(index + 1));
    });

    return children;
  }

  /** Đổi số node và tiền tố số của các node con đánh theo cha (bước 3 ⇒ 3.1, 3.2…, không còn 1.1 sau khi chèn QĐ). */
  protected renumber(node: ProcessTreeNode, text: string): void {
    const prefix = node.circleText ? `${node.circleText}.` : '';
    node.circleText = text;
    for (const child of node.children) {
      if (prefix && child.circleText.startsWith(prefix)) {
        this.renumber(child, `${text}.${child.circleText.slice(prefix.length)}`);
      }
    }
  }

  protected appendBranchStepItem(
    children: ProcessTreeNode[],
    item: ImportFlow['block'][number],
    circleText: string,
    id: string,
    build: BranchBuild,
    done: boolean,
  ): void {
    // Bước lập sau Kết thúc: khoá ⊕ cho tới khi nhánh Kết thúc, áp cho cả chiều nhập và chiều xuất
    const itemBuild = item.afterFinish ? { ...build, locked: !done || !!build.ctx.viewOnly || this.isOverdue(build.ctx.branchKey) } : build;
    if (item.type === 'qlcl') {
      const groupId = `${id}-${item.stepKey}`;
      const groupBuild: BranchBuild = { ...itemBuild, ctx: { ...build.ctx, parentId: groupId } };
      const kids = item.children.map((ch, k) =>
        this.docNode(
          { id: `${groupId}-${ch.stepKey}`, level: 2, circleText: String(k + 1), inGroup: true },
          item.afterFinish ? { ...ch, afterFinish: true } : ch,
          groupBuild,
        ),
      );
      // Nhóm có văn bản ở bước con ⇒ tô đậm như node chứng từ đã có bản ghi (vòng số đặc, chữ đỏ); chưa có ⇒ xám như cũ
      const filled = kids.some((kid) => hasDocRecord(kid));
      children.push(makeNode({
        id: groupId, kind: 'group', level: 1, circleText, label: item.label, children: kids,
        circle: filled ? 'completed' : 'active', filled,
      }));
      build.meta.set(groupId, {
        ...build.ctx,
        stepKey: item.stepKey,
        label: item.label,
        docTypeCode: null,
        inspectionKind: null,
        hasRecord: false,
        recordId: null,
        afterFinish: item.afterFinish,
      });
      return;
    }
    const slot: DocSlot = { id: `${id}-${item.stepKey}`, level: 1, circleText, inGroup: false };
    const storehouses = this.storehousesOf(item, itemBuild.storehouses);
    children.push(
      storehouses.length ? this.storehouseStepNode(slot, item, itemBuild, storehouses) : this.docNode(slot, item, itemBuild),
    );
  }

  /** Khối bước hiện của nhánh; bước lập sau mốc Kết thúc (BPMN hoặc cấu hình BE) đánh dấu để đặt sau node Kết thúc. */
  protected branchBlock(flow: ImportFlow, context: Record<string, string>, hiddenDocTypes: string[]): ImportBlockItem[] {
    const afterTypes = new Set(this.tree()?.afterFinishDocTypes ?? []);
    // Nhập hàng vào kho là node nhóm đứng sau Phiếu nhập kho (BA chốt vòng 25 Q29: giữ node như md TQ:301, NHVK:11;
    // thay lần ẩn theo DTNN_2026_PM-1036)
    return visibleBranchBlock(flow, context, hiddenDocTypes).map((item) => markAfterFinish(item, afterTypes));
  }

  /**
   * Số QĐ giao nhiệm vụ của nhánh trong QĐ của nhánh. QĐ giao NV là văn bản phụ (ĐCNB lương thực · muối) thì không thay
   * văn bản mở nhánh (BA chốt vòng 28 Q6).
   */
  protected assignDecisionNo(
    branch: DecisionTreeBranch,
    current: DecisionTreeBranch['decisions'],
    importTree = true,
  ): string | null {
    const assignKinds = this.tree()?.assignDecisionKinds ?? [];
    const letterKinds = this.tree()?.letterOpeningKinds ?? [];
    const kindOf = (d: DecisionTreeBranch['decisions'][number]): string => d.attrs?.[IMPORT_DECISION_KIND_FIELD] ?? '';
    const isAssign = (d: DecisionTreeBranch['decisions'][number]): boolean => assignKinds.includes(kindOf(d));
    const supplementary = (branch.supplementaryDecisions ?? []).filter((d) => !isAssign(d));
    // Công văn Chi cục mở nhánh ≡ QĐ giao NV (md §4.4.1): đứng TRƯỚC văn bản phụ (QĐ nhập kho căn cứ Công văn đó) — C-01 14/11
    const letterOpener = (d: DecisionTreeBranch['decisions'][number]): boolean =>
      !!d.branchOpening && letterKinds.includes(kindOf(d));
    const decision =
      current.find((d) => isAssign(d)) ??
      (importTree ? current.find((d) => letterOpener(d)) : undefined) ??
      supplementary.find((d) => d.leading) ??
      current.find((d) => d.leading);
    // Số QĐ giao NV của chứng từ = văn bản của CHÍNH nhánh Chi cục (md 0-thiet-ke-tong-quan.md §4.4.1, lenh-nhap-kho.md:69),
    // tức DOC_NO của QĐ này. KHÔNG dùng attr DECISION_NO của nó: đó là số văn bản cấp Cục (QĐ giao chỉ tiêu / Công văn Cục),
    // nằm ngoài nguồn SQL của ô Số QĐ ⇒ BE bỏ giá trị, báo "Số QĐ giao NV nhập hàng không được để trống" khi lưu (V-DEF-T139-01).
    return decision?.docNo ?? null;
  }
}
