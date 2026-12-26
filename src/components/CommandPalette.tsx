import { ArrowUpRight, Compass, Layers, Search, Shuffle, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useAppRouter } from '../app/RouterProvider';
import { AvatarCanvas } from './AvatarCanvas';
import {
  getUnifiedExplorePlugins,
  isCharacterEngineStyleId,
  resolvePluginDomain,
  VECTOR_DOMAIN_META,
} from '../lib/styleEngine';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const { navigate, openInStudio, openInCharacterStudio, openStyleMonograph } = useAppRouter();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const allPlugins = useMemo(() => getUnifiedExplorePlugins(), []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const domainLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const d of VECTOR_DOMAIN_META) map.set(d.id, d.label);
    return map;
  }, []);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Show 1 representative per domain first, then popular styles
      return allPlugins.slice(0, 12);
    }
    return allPlugins
      .filter((p) => {
        const domain = domainLabelMap.get(resolvePluginDomain(p)) ?? '';
        return (
          p.displayName.toLowerCase().includes(q) ||
          p.zhName.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          (p.creator ?? '').toLowerCase().includes(q) ||
          domain.includes(q) ||
          p.movementLabel.toLowerCase().includes(q)
        );
      })
      .slice(0, 14);
  }, [allPlugins, domainLabelMap, query]);

  const launchPlugin = (styleId: string) => {
    onClose();
    if (isCharacterEngineStyleId(styleId)) {
      openInCharacterStudio(styleId);
      return;
    }
    openInStudio(styleId);
  };

  const quickActions = [
    {
      label: '探索全部风格图谱',
      hint: 'Explore',
      icon: Compass,
      action: () => {
        onClose();
        navigate({ page: 'explore' });
      },
    },
    {
      label: '打开图形编辑器',
      hint: 'Editor',
      icon: Layers,
      action: () => {
        onClose();
        navigate({ page: 'studio' });
      },
    },
    {
      label: '随机抽取一个风格灵感',
      hint: 'Random',
      icon: Shuffle,
      action: () => {
        const pick = allPlugins[Math.floor(Math.random() * allPlugins.length)];
        if (pick) launchPlugin(pick.id);
      },
    },
  ];

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => Math.min(prev + 1, Math.max(matches.length - 1, 0)));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter' && matches[activeIndex]) {
        e.preventDefault();
        launchPlugin(matches[activeIndex].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-[#121210]/35 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="快速搜索风格与操作"
    >
      <div
        className="w-full max-w-[600px] bg-[#FFFFFF] border border-[#E4E2DC] rounded-2xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E4E2DC]">
          <Search className="w-4 h-4 text-[#57544F] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="搜索风格、门类（如 图标 / 底纹 / 篆刻 / 像素）或创作者..."
            className="flex-1 bg-transparent text-sm text-[#121210] placeholder:text-[#8A857C] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭搜索面板"
            className="p-1 text-[#57544F] hover:text-[#121210] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#F1EFE9]">
          {/* Quick Actions */}
          {!query.trim() && (
            <div className="p-2">
              <div className="px-2.5 py-1.5 text-xs text-[#8A857C]">快捷入口</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                {quickActions.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={item.action}
                      className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-left text-xs font-medium text-[#121210] hover:bg-[#F8F7F4] transition-colors cursor-pointer"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Style Matches */}
          <div className="p-2">
            <div className="px-2.5 py-1.5 text-xs text-[#8A857C] tabular-nums">
              {query.trim() ? `匹配结果 (${matches.length})` : `推荐风格包 (${allPlugins.length})`}
            </div>
            {matches.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#57544F]">
                没有找到匹配的风格包，换个关键词试试
              </div>
            ) : (
              matches.map((plugin, idx) => {
                const isActive = idx === activeIndex;
                const domainLabel = domainLabelMap.get(resolvePluginDomain(plugin)) ?? plugin.movementLabel;
                return (
                  <div
                    key={plugin.id}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl transition-colors cursor-pointer ${
                      isActive ? 'bg-[#F8F7F4]' : 'hover:bg-[#F8F7F4]/60'
                    }`}
                    onClick={() => launchPlugin(plugin.id)}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-[#E4E2DC] bg-[#F8F7F4]">
                        <AvatarCanvas
                          styleId={plugin.id}
                          seed={plugin.recommendedSeeds[0] ?? 'VectorKit'}
                          backgroundColor={[plugin.featuredBackground]}
                          alt={plugin.displayName}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#121210] truncate">
                          {plugin.displayName}
                        </div>
                        <div className="text-xs text-[#57544F] truncate">
                          {plugin.zhName} · {domainLabel} · {plugin.creator ?? 'VectorKit'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onClose();
                          openStyleMonograph(plugin.id, plugin.recommendedSeeds[0]);
                        }}
                        className="px-2 py-1 text-xs text-[#57544F] hover:text-[#121210] cursor-pointer"
                      >
                        规格
                      </button>
                      <ArrowUpRight className="w-4 h-4 text-[#8A857C]" aria-hidden="true" />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="px-4 py-2.5 bg-[#F8F7F4] border-t border-[#E4E2DC] flex items-center justify-between text-xs text-[#8A857C]">
          <span>上下键选择 · 回车打开</span>
          <span className="font-mono">ESC 关闭</span>
        </div>
      </div>
    </div>
  );
}
