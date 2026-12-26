import { useCallback, useEffect, useState, type RefObject } from 'react';

interface UseSectionScrollSpyOptions {
  sectionIds: string[];
  scrollRootRef?: RefObject<HTMLDivElement | null>;
  topOffset?: number;
  resetKey?: string;
}

/**
 * 通用容器内锚点滚动监听 Hook（适配 Sticky 吸顶导航与动态折叠面板）。
 * 支持：
 * - 基于 scrollRoot 内各 section 相对顶部偏移实时计算当前激活分栏；
 * - 点击导航项时精确滚动至对应 section（扣除吸顶栏高度）。
 */
export function useSectionScrollSpy({
  sectionIds,
  scrollRootRef,
  topOffset = 52,
  resetKey,
}: UseSectionScrollSpyOptions) {
  const [activeSectionId, setActiveSectionId] = useState<string>(sectionIds[0] ?? '');

  useEffect(() => {
    setActiveSectionId(sectionIds[0] ?? '');
  }, [resetKey]);

  useEffect(() => {
    if (sectionIds.length === 0) {
      setActiveSectionId('');
      return;
    }
    if (!sectionIds.includes(activeSectionId)) {
      setActiveSectionId(sectionIds[0]);
    }
  }, [sectionIds, activeSectionId]);

  useEffect(() => {
    const root = scrollRootRef?.current;
    if (!root || sectionIds.length === 0) return;

    const resolveActive = () => {
      const rootRect = root.getBoundingClientRect();
      const thresholdY = rootRect.top + topOffset + 18;
      let currentId = sectionIds[0];

      // 滚动至底部时优先激活最后一个可见分区
      const nearBottom = root.scrollTop + root.clientHeight >= root.scrollHeight - 12;
      if (nearBottom) {
        for (let i = sectionIds.length - 1; i >= 0; i--) {
          const id = sectionIds[i];
          const el = root.querySelector<HTMLElement>(`[data-section-id="${CSS.escape(id)}"]`);
          if (el) {
            setActiveSectionId(id);
            return;
          }
        }
      }

      for (const id of sectionIds) {
        const el = root.querySelector<HTMLElement>(`[data-section-id="${CSS.escape(id)}"]`);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= thresholdY) {
          currentId = id;
        } else {
          break;
        }
      }

      setActiveSectionId(currentId);
    };

    resolveActive();
    root.addEventListener('scroll', resolveActive, { passive: true });
    return () => root.removeEventListener('scroll', resolveActive);
  }, [scrollRootRef, sectionIds, topOffset]);

  const scrollToSection = useCallback(
    (id: string) => {
      setActiveSectionId(id);
      const root = scrollRootRef?.current;
      if (!root) return;

      requestAnimationFrame(() => {
        const el = root.querySelector<HTMLElement>(`[data-section-id="${CSS.escape(id)}"]`);
        if (!el) return;
        const rootRect = root.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        const targetTop = Math.max(0, root.scrollTop + (elRect.top - rootRect.top) - topOffset);
        root.scrollTo({ top: targetTop, behavior: 'smooth' });
      });
    },
    [scrollRootRef, topOffset]
  );

  return {
    activeSectionId,
    setActiveSectionId,
    scrollToSection,
  };
}
