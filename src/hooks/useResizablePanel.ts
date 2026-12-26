import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  clampNumber,
  evaluatePanelDrag,
  readPersistedPanelState,
  shouldExpandFromCollapsedDrag,
  writePersistedPanelState,
  type PanelEdge,
  type ResizablePanelBounds,
} from '../utils/resizablePanel';

export interface UseResizablePanelOptions {
  edge: PanelEdge;
  bounds: ResizablePanelBounds;
  storageKey?: string;
}

export interface UseResizablePanelResult {
  width: number;
  collapsed: boolean;
  isDragging: boolean;
  approachingCollapse: boolean;
  willCollapse: boolean;
  expand: () => void;
  collapse: () => void;
  toggle: () => void;
  resetWidth: () => void;
  onHandlePointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
  onCollapsedBarPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
  onHandleKeyDown: (e: ReactKeyboardEvent<HTMLElement>) => void;
}

export function useResizablePanel({
  edge,
  bounds,
  storageKey,
}: UseResizablePanelOptions): UseResizablePanelResult {
  const initial = useRef(readPersistedPanelState(storageKey, bounds));
  const [width, setWidth] = useState<number>(initial.current.width);
  const [collapsed, setCollapsed] = useState<boolean>(initial.current.collapsed);
  const [isDragging, setIsDragging] = useState(false);
  const [approachingCollapse, setApproachingCollapse] = useState(false);
  const [willCollapse, setWillCollapse] = useState(false);

  const widthRef = useRef(width);
  widthRef.current = width;
  const collapsedRef = useRef(collapsed);
  collapsedRef.current = collapsed;

  useEffect(() => {
    writePersistedPanelState(storageKey, { width, collapsed });
  }, [storageKey, width, collapsed]);

  const expand = useCallback(() => {
    setCollapsed(false);
    setApproachingCollapse(false);
    setWillCollapse(false);
  }, []);

  const collapse = useCallback(() => {
    setCollapsed(true);
    setApproachingCollapse(false);
    setWillCollapse(false);
  }, []);

  const toggle = useCallback(() => {
    setCollapsed((prev) => !prev);
    setApproachingCollapse(false);
    setWillCollapse(false);
  }, []);

  const resetWidth = useCallback(() => {
    setWidth(clampNumber(bounds.defaultWidth, bounds.minWidth, bounds.maxWidth));
    setCollapsed(false);
    setApproachingCollapse(false);
    setWillCollapse(false);
  }, [bounds.defaultWidth, bounds.maxWidth, bounds.minWidth]);

  const onHandlePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      e.preventDefault();

      const startX = e.clientX;
      const startWidth = widthRef.current;
      let latestWillCollapse = false;

      setIsDragging(true);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';

      const onMove = (ev: PointerEvent) => {
        const result = evaluatePanelDrag(startWidth, ev.clientX - startX, edge, bounds);
        latestWillCollapse = result.willCollapse;
        setWidth(result.displayWidth);
        setApproachingCollapse(result.approachingCollapse);
        setWillCollapse(result.willCollapse);
      };

      const finish = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', finish);
        window.removeEventListener('pointercancel', finish);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';

        setIsDragging(false);
        setApproachingCollapse(false);
        setWillCollapse(false);

        if (latestWillCollapse) {
          setCollapsed(true);
        }
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', finish);
      window.addEventListener('pointercancel', finish);
    },
    [bounds, edge]
  );

  /** 已折叠状态下：向外拖出即可拉开恢复，点击则直接展开 */
  const onCollapsedBarPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      const startX = e.clientX;
      let draggedOut = false;

      const onMove = (ev: PointerEvent) => {
        if (
          !draggedOut &&
          collapsedRef.current &&
          shouldExpandFromCollapsedDrag(ev.clientX - startX, edge)
        ) {
          draggedOut = true;
          setCollapsed(false);
          setWidth(bounds.minWidth);
        }
      };

      const finish = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', finish);
        window.removeEventListener('pointercancel', finish);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', finish);
      window.addEventListener('pointercancel', finish);
    },
    [bounds.minWidth, edge]
  );

  const onHandleKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLElement>) => {
      const step = e.shiftKey ? 32 : 16;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const evalRes = evaluatePanelDrag(widthRef.current, -step, edge, bounds);
        if (evalRes.willCollapse) {
          setCollapsed(true);
        } else {
          setCollapsed(false);
          setWidth(evalRes.displayWidth);
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const evalRes = evaluatePanelDrag(widthRef.current, step, edge, bounds);
        if (evalRes.willCollapse) {
          setCollapsed(true);
        } else {
          setCollapsed(false);
          setWidth(evalRes.displayWidth);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    },
    [bounds, edge, toggle]
  );

  return {
    width,
    collapsed,
    isDragging,
    approachingCollapse,
    willCollapse,
    expand,
    collapse,
    toggle,
    resetWidth,
    onHandlePointerDown,
    onCollapsedBarPointerDown,
    onHandleKeyDown,
  };
}
