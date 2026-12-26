export type PanelEdge = 'left' | 'right';

export interface ResizablePanelBounds {
  /** 默认展开宽度（px） */
  defaultWidth: number;
  /** 可用的最小内容宽度（px），低于此值不再压缩排版，继续向内拖将触发折叠阈值 */
  minWidth: number;
  /** 最大可拖放宽度（px） */
  maxWidth: number;
  /** 向内拖拽越过此阈值（px）后进入“松开即折叠”状态 */
  collapseThreshold: number;
}

export interface PersistedPanelState {
  width: number;
  collapsed: boolean;
}

export interface DragEvaluation {
  /** 视觉渲染宽度（安全限制在 [minWidth, maxWidth] 内，防止内容被压碎） */
  displayWidth: number;
  /** 原始拖拽估算宽度，用于判断是否越过折叠阈值 */
  rawWidth: number;
  /** 是否已越过折叠阈值（松开指针即可完成折叠） */
  willCollapse: boolean;
  /** 已进入向内过拖区间（minWidth 与 collapseThreshold 之间的阻力缓冲提示） */
  approachingCollapse: boolean;
}

export function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * 根据指针横向位移计算边缘面板的目标宽度与折叠阈值状态。
 * - left 面板：向右（deltaX > 0）变宽，向左（deltaX < 0）变窄/折叠
 * - right 面板：向左（deltaX < 0）变宽，向右（deltaX > 0）变窄/折叠
 */
export function evaluatePanelDrag(
  startWidth: number,
  deltaX: number,
  edge: PanelEdge,
  bounds: ResizablePanelBounds
): DragEvaluation {
  const signedDelta = edge === 'left' ? deltaX : -deltaX;
  const rawWidth = startWidth + signedDelta;
  const displayWidth = clampNumber(rawWidth, bounds.minWidth, bounds.maxWidth);
  const approachingCollapse = rawWidth < bounds.minWidth - 12 && rawWidth > bounds.collapseThreshold;
  const willCollapse = rawWidth <= bounds.collapseThreshold;

  return {
    displayWidth,
    rawWidth,
    willCollapse,
    approachingCollapse,
  };
}

/**
 * 在面板已折叠时，判断向外拖拽是否达到重新展开的最小唤醒距离。
 */
export function shouldExpandFromCollapsedDrag(deltaX: number, edge: PanelEdge, wakeThresholdPx = 44): boolean {
  const outwardDelta = edge === 'left' ? deltaX : -deltaX;
  return outwardDelta >= wakeThresholdPx;
}

export function readPersistedPanelState(
  storageKey: string | undefined,
  bounds: ResizablePanelBounds
): PersistedPanelState {
  const fallback: PersistedPanelState = {
    width: clampNumber(bounds.defaultWidth, bounds.minWidth, bounds.maxWidth),
    collapsed: false,
  };
  if (!storageKey || typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedPanelState>;
    const width =
      typeof parsed.width === 'number' && Number.isFinite(parsed.width)
        ? clampNumber(parsed.width, bounds.minWidth, bounds.maxWidth)
        : fallback.width;
    const collapsed = typeof parsed.collapsed === 'boolean' ? parsed.collapsed : false;
    return { width, collapsed };
  } catch {
    return fallback;
  }
}

export function writePersistedPanelState(
  storageKey: string | undefined,
  state: PersistedPanelState
): void {
  if (!storageKey || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // 忽略隐私模式或配额限制导致的写入异常
  }
}
