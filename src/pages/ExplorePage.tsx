import { ArrowUpRight, Dices, Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useAppRouter } from '../app/RouterProvider';
import { AvatarCanvas } from '../components/AvatarCanvas';
import { POETIC_SEEDS } from '../data/stylesCatalog';
import {
  getUnifiedExplorePlugins,
  isCharacterEngineStyleId,
  resolvePluginDomain,
  VECTOR_DOMAIN_META,
  type VectorDomainId,
} from '../lib/styleEngine';

type SourceFilter = 'all' | 'native' | 'community';

export function ExplorePage() {
  const { openInStudio, openInCharacterStudio, openStyleMonograph, openCommandPalette } =
    useAppRouter();

  const allPlugins = useMemo(() => getUnifiedExplorePlugins(), []);
  const [activeDomain, setActiveDomain] = useState<VectorDomainId>('all');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [globalSeed, setGlobalSeed] = useState('');
  const [searchText, setSearchText] = useState('');
  const [seedNonce, setSeedNonce] = useState(0);

  const domainCounts = useMemo(() => {
    const counts = new Map<VectorDomainId, number>();
    counts.set('all', allPlugins.length);
    for (const p of allPlugins) {
      const d = resolvePluginDomain(p);
      counts.set(d, (counts.get(d) ?? 0) + 1);
    }
    return counts;
  }, [allPlugins]);

  const filteredPlugins = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return allPlugins.filter((plugin) => {
      if (sourceFilter === 'native' && plugin.source === 'dicebear') return false;
      if (sourceFilter === 'community' && plugin.source !== 'dicebear') return false;
      if (activeDomain !== 'all' && resolvePluginDomain(plugin) !== activeDomain) return false;
      if (q) {
        return (
          plugin.displayName.toLowerCase().includes(q) ||
          plugin.zhName.toLowerCase().includes(q) ||
          (plugin.creator ?? '').toLowerCase().includes(q) ||
          plugin.movementLabel.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activeDomain, allPlugins, searchText, sourceFilter]);

  const handleShuffleAll = () => {
    const base = POETIC_SEEDS[Math.floor(Math.random() * POETIC_SEEDS.length)] ?? 'Atelier';
    setGlobalSeed(`${base}-${Math.floor(Math.random() * 900 + 100)}`);
    setSeedNonce((n) => n + 1);
  };

  // Spacebar shuffles all visible cards when not typing in an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        handleShuffleAll();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const openPlugin = (styleId: string, seed: string) => {
    if (isCharacterEngineStyleId(styleId)) {
      openInCharacterStudio(styleId, seed);
      return;
    }
    openInStudio(styleId, seed);
  };

  const nativeCount = useMemo(
    () => allPlugins.filter((p) => p.source !== 'dicebear').length,
    [allPlugins]
  );

  return (
    <div className="max-w-[1360px] mx-auto px-6 py-10 space-y-10">
      {/* Editorial Minimal Header + Live Multi-Card Seed Scrubber */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E4E2DC]">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs text-[#57544F] tabular-nums">
            统一开源引擎 · 8 大矢量门类 · {nativeCount} 套原生风格包 · {allPlugins.length - nativeCount} 套社区扩展
          </p>
          <h1 className="font-editorial text-4xl sm:text-[2.75rem] leading-[1.12] font-medium tracking-tight text-[#121210] [text-wrap:balance]">
            一套种子，实时驱动全部矢量风格
          </h1>
        </div>

        {/* Modern Inline Seed + Search Command Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 lg:min-w-[460px]">
          <label className="relative flex-1">
            <span className="sr-only">全局同步种子</span>
            <input
              type="text"
              value={globalSeed}
              onChange={(e) => setGlobalSeed(e.target.value)}
              placeholder="输入全局种子同步预览全部卡片..."
              className="w-full h-11 pl-3.5 pr-10 text-sm font-mono bg-[#FFFFFF] text-[#121210] placeholder:font-sans placeholder:text-[#8A857C] border border-[#E4E2DC] rounded-xl focus:outline-none focus:border-[#1D4ED8] transition-colors"
            />
            {globalSeed && (
              <button
                type="button"
                onClick={() => setGlobalSeed('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#8A857C] hover:text-[#121210] cursor-pointer"
              >
                清除
              </button>
            )}
          </label>

          <button
            type="button"
            onClick={handleShuffleAll}
            className="h-11 inline-flex items-center justify-center gap-2 px-4 text-sm font-medium bg-[#121210] hover:bg-[#1D4ED8] text-white rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Dices className="w-4 h-4" aria-hidden="true" />
            <span>全库换种</span>
          </button>
        </div>
      </section>

      {/* Category Rail + Source Filter + Quick Search */}
      <section className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="矢量门类筛选"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
        >
          {VECTOR_DOMAIN_META.map((domain) => {
            const count = domainCounts.get(domain.id) ?? 0;
            const active = activeDomain === domain.id;
            return (
              <button
                key={domain.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveDomain(domain.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#121210] text-white'
                    : 'text-[#57544F] hover:text-[#121210] hover:bg-[#F1EFE9]'
                }`}
              >
                <span>{domain.label}</span>
                <span
                  className={`text-xs tabular-nums ${
                    active ? 'text-white/70' : 'text-[#8A857C]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-[#8A857C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="筛选名称或创作者"
              className="w-44 h-9 pl-8 pr-3 text-xs bg-[#FFFFFF] text-[#121210] border border-[#E4E2DC] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>

          <div
            role="group"
            aria-label="来源筛选"
            className="flex items-center gap-0.5 p-0.5 bg-[#F1EFE9] rounded-lg"
          >
            {(
              [
                { id: 'all', label: '全部' },
                { id: 'native', label: '自研原生' },
                { id: 'community', label: '社区扩展' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSourceFilter(item.id)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                  sourceFilter === item.id
                    ? 'bg-[#FFFFFF] text-[#121210] shadow-xs'
                    : 'text-[#57544F] hover:text-[#121210]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={openCommandPalette}
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 text-xs text-[#57544F] bg-[#FFFFFF] border border-[#E4E2DC] hover:border-[#121210] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>快速跳转</span>
            <span className="font-mono text-[#8A857C]">⌘K</span>
          </button>
        </div>
      </section>

      {/* Active Category Quiet Context */}
      {activeDomain !== 'all' && (
        <p className="text-sm text-[#57544F] -mt-4">
          {VECTOR_DOMAIN_META.find((d) => d.id === activeDomain)?.description}
        </p>
      )}

      {/* Visual Atlas Grid — Zero Pills, Hover Quick Actions */}
      {filteredPlugins.length === 0 ? (
        <div className="py-20 text-center space-y-3 border border-[#E4E2DC] rounded-2xl bg-[#FFFFFF]">
          <p className="text-sm text-[#57544F]">当前筛选下没有匹配的风格包</p>
          <button
            type="button"
            onClick={() => {
              setActiveDomain('all');
              setSourceFilter('all');
              setSearchText('');
            }}
            className="px-4 py-2 text-xs font-medium text-[#121210] bg-[#F1EFE9] hover:bg-[#E4E2DC] rounded-lg cursor-pointer"
          >
            重置筛选条件
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-9">
          {filteredPlugins.map((plugin) => {
            const cardSeed =
              globalSeed.trim() ||
              plugin.recommendedSeeds[seedNonce % Math.max(plugin.recommendedSeeds.length, 1)] ||
              'VectorKit';
            const domain = resolvePluginDomain(plugin);
            const domainLabel =
              VECTOR_DOMAIN_META.find((d) => d.id === domain)?.label ?? plugin.movementLabel;
            const isRigged = isCharacterEngineStyleId(plugin.id);

            return (
              <article key={plugin.id} className="group flex flex-col">
                <div
                  onClick={() => openPlugin(plugin.id, cardSeed)}
                  className="relative aspect-square rounded-2xl overflow-hidden bg-[#FFFFFF] border border-[#E4E2DC] cursor-pointer transition-transform duration-200 ease-out group-hover:-translate-y-0.5"
                >
                  <AvatarCanvas
                    styleId={plugin.id}
                    seed={cardSeed}
                    backgroundColor={[plugin.featuredBackground]}
                    alt={`${plugin.displayName} 预览`}
                    className="w-full h-full"
                  />

                  {/* Subtle Hover Action Dock (No Badge Clutter) */}
                  <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-150">
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#121210]/90 text-white rounded-lg backdrop-blur-sm">
                      <span>{isRigged ? '角色编辑' : '进入编辑'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openStyleMonograph(plugin.id, cardSeed);
                      }}
                      className="px-2.5 py-1.5 text-xs font-medium bg-[#FFFFFF]/95 text-[#121210] rounded-lg border border-[#E4E2DC] hover:border-[#121210] cursor-pointer backdrop-blur-sm"
                    >
                      规格
                    </button>
                  </div>
                </div>

                {/* Clean Zero-Pill Unboxed Metadata */}
                <div className="pt-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => openPlugin(plugin.id, cardSeed)}
                      className="block text-left text-[15px] font-medium text-[#121210] hover:text-[#1D4ED8] transition-colors truncate cursor-pointer"
                    >
                      {plugin.displayName}
                    </button>
                    <p className="text-xs text-[#57544F] truncate mt-0.5">
                      {plugin.zhName} · {domainLabel}
                    </p>
                  </div>

                  <span className="text-xs text-[#8A857C] whitespace-nowrap shrink-0 pt-0.5">
                    {plugin.creator ?? 'VectorKit'}
                  </span>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
