import {
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useResizablePanel } from '../hooks/useResizablePanel';
import type { PanelEdge, ResizablePanelBounds } from '../utils/resizablePanel';

export interface ResizableSidePanelProps {
  /** 面板停靠方向 */
  edge: PanelEdge;
  /** 折叠态或辅助语义名称 */
  title: string;
  /** 宽度上下界与折叠阈值 */
  bounds: ResizablePanelBounds;
  /** 持久化存储 Key（不传则仅保留内存状态） */
  storageKey?: string;
  /** 面板头部内容；未传时默认不额外占用高度 */
  header?: ReactNode;
  /** 面板头部容器补充样式 */
  headerClassName?: string;
  /** 断点显隐控制类（例如 hidden lg:flex） */
  responsiveClassName?: string;
  children: ReactNode;
}

/**
 * 通用可拖拽调节宽度 + 阈值自动折叠侧边栏容器
 * 设计规范：
 * - 完全解耦业务逻辑，仅负责边缘停靠、拖拽调节、阈值反馈与折叠恢复；
 * - 缩小至 minWidth 以下继续向内拖，会在阈值边界给出清晰视觉提示，松手自动折叠；
 * - 双击拖拽分隔线恢复默认宽度，折叠态支持点击或向外拖拽展开。
 */
export function ResizableSidePanel({
  edge,
  title,
  bounds,
  storageKey,
  header,
  headerClassName = '',
  responsiveClassName = 'hidden lg:flex',
  children,
}: ResizableSidePanelProps) {
  const {
    width,
    collapsed,
    isDragging,
    approachingCollapse,
    willCollapse,
    expand,
    collapse,
    resetWidth,
    onHandlePointerDown,
    onCollapsedBarPointerDown,
    onHandleKeyDown,
  } = useResizablePanel({ edge, bounds, storageKey });

  const isLeft = edge === 'left';
  const CollapseIcon = isLeft ? PanelLeftClose : PanelRightClose;
  const ExpandIcon = isLeft ? PanelLeftOpen : PanelRightOpen;

  if (collapsed) {
    return (
      <aside
        aria-label={`${title}（已折叠）`}
        onPointerDown={onCollapsedBarPointerDown}
        className={`${responsiveClassName} flex-col items-center justify-between w-11 shrink-0 bg-[#FFFFFF] ${
          isLeft ? 'border-r' : 'border-l'
        } border-[#E4E2DC] h-[calc(100vh-4rem)] sticky top-16 py-3 select-none`}
      >
        <button
          type="button"
          onClick={expand}
          title={`展开${title}（也可直接向外拖拽拉开）`}
          aria-label={`展开${title}`}
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#57544F] hover:text-[#121210] hover:bg-[#F1EFE9] transition-colors cursor-pointer"
        >
          <ExpandIcon className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={expand}
          className="flex-1 flex items-center justify-center w-full cursor-pointer group"
          aria-label={`展开${title}`}
        >
          <span className="[writing-mode:vertical-rl] text-xs tracking-widest text-[#8A857C] group-hover:text-[#121210] transition-colors">
            {title}
          </span>
        </button>

        <span
          aria-hidden="true"
          className="w-1 h-8 rounded-full bg-[#E4E2DC]"
        />
      </aside>
    );
  }

  return (
    <aside
      aria-label={title}
      style={{ width: `${width}px` }}
      className={`${responsiveClassName} relative flex-col shrink-0 bg-[#FFFFFF] ${
        isLeft ? 'border-r' : 'border-l'
      } border-[#E4E2DC] h-[calc(100vh-4rem)] sticky top-16 ${
        isDragging ? '' : 'transition-[width] duration-150 ease-out'
      }`}
    >
      {/* 可选标题栏 + 快捷折叠开关 */}
      {header !== undefined ? (
        <div
          className={`shrink-0 flex items-center justify-between gap-2 border-b border-[#E4E2DC] ${headerClassName}`}
        >
          <div className="min-w-0 flex-1">{header}</div>
          <button
            type="button"
            onClick={collapse}
            title={`折叠${title}`}
            aria-label={`折叠${title}`}
            className="mr-2 inline-flex items-center justify-center w-7 h-7 rounded-md text-[#8A857C] hover:text-[#121210] hover:bg-[#E4E2DC]/60 transition-colors cursor-pointer shrink-0"
          >
            <CollapseIcon className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {/* 内容区域：达到折叠阈值时淡出提示即将折叠 */}
      <div
        className={`flex-1 min-h-0 flex flex-col transition-opacity duration-150 ${
          willCollapse ? 'opacity-30' : approachingCollapse ? 'opacity-70' : 'opacity-100'
        }`}
      >
        {children}
      </div>

      {/* 达到折叠阈值时的明确居中视觉反馈 */}
      {(willCollapse || approachingCollapse) && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-4 bg-[#F8F7F4]/55 backdrop-blur-[1px]"
        >
          <div
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border shadow-sm text-xs font-medium transition-colors ${
              willCollapse
                ? 'bg-[#121210] text-white border-[#121210]'
                : 'bg-[#FFFFFF] text-[#57544F] border-[#E4E2DC]'
            }`}
          >
            <CollapseIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">
              {willCollapse ? `松开折叠${title}` : '继续向内拖拽将折叠'}
            </span>
          </div>
        </div>
      )}

      {/* 边缘拖拽分隔条（支持拖拽缩放、跨阈值折叠、双击重置、键盘方向键微调） */}
      <div
        role="separator"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label={`调节${title}宽度`}
        aria-valuemin={bounds.minWidth}
        aria-valuemax={bounds.maxWidth}
        aria-valuenow={Math.round(width)}
        title="拖拽调节宽度 · 拖至最小阈值自动折叠 · 双击重置默认"
        onPointerDown={onHandlePointerDown}
        onDoubleClick={resetWidth}
        onKeyDown={onHandleKeyDown}
        className={`group absolute top-0 bottom-0 z-30 w-3 cursor-col-resize flex items-center justify-center focus:outline-none ${
          isLeft ? '-right-1.5' : '-left-1.5'
        }`}
      >
        {/* 1px 高亮引导线 */}
        <span
          aria-hidden="true"
          className={`w-[2px] h-full transition-colors duration-150 ${
            willCollapse
              ? 'bg-[#D97706]'
              : isDragging
                ? 'bg-[#1D4ED8]'
                : 'bg-transparent group-hover:bg-[#1D4ED8]/60 group-focus-visible:bg-[#1D4ED8]'
          }`}
        />

        {/* 中段可见抓手指示条 + 拖拽时实时宽度读数 */}
        <span
          aria-hidden="true"
          className={`absolute top-1/2 -translate-y-1/2 w-1.5 h-10 rounded-full border transition-all duration-150 ${
            willCollapse
              ? 'bg-[#D97706] border-[#D97706] scale-y-110'
              : isDragging
                ? 'bg-[#1D4ED8] border-[#1D4ED8] scale-y-110'
                : 'bg-[#FFFFFF] border-[#D5D1C8] opacity-70 group-hover:opacity-100 group-hover:border-[#1D4ED8]'
          }`}
        />

        {isDragging && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-4 px-2 py-0.5 rounded-md text-[11px] font-mono tabular-nums whitespace-nowrap shadow-xs border ${
              willCollapse
                ? 'bg-[#D97706] text-white border-[#D97706]'
                : 'bg-[#121210] text-white border-[#121210]'
            } ${isLeft ? 'left-3.5' : 'right-3.5'}`}
          >
            {willCollapse ? '折叠' : `${Math.round(width)}px`}
          </span>
        )}
      </div>
    </aside>
  );
}
