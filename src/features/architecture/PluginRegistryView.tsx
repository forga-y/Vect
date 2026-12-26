import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAppRouter } from '../../app/RouterProvider';
import { AvatarCanvas } from '../../components/AvatarCanvas';
import {
  getInspectorStylePlugins,
  getStylePlugin,
  getStyleRuntimeBundle,
  parsePluginSchema,
} from '../../lib/styleEngine';
import type { SvgStyleId } from '../../types/avatar';

export function PluginRegistryView() {
  const { openInStudio, openStyleMonograph } = useAppRouter();
  const allPlugins = useMemo(() => getInspectorStylePlugins(), []);
  const [sourceFilter, setSourceFilter] = useState<'all' | 'custom-svg' | 'dicebear'>('all');
  const [selectedStyleId, setSelectedStyleId] = useState<SvgStyleId>('coutureCroquis');

  const visiblePlugins = useMemo(() => {
    if (sourceFilter === 'all') return allPlugins;
    if (sourceFilter === 'custom-svg') return allPlugins.filter((p) => p.source === 'custom-svg');
    return allPlugins.filter((p) => p.source !== 'custom-svg');
  }, [allPlugins, sourceFilter]);

  const effectiveSelectedId = visiblePlugins.some((p) => p.id === selectedStyleId)
    ? selectedStyleId
    : visiblePlugins[0]?.id ?? 'coutureCroquis';

  const selectedData = useMemo(() => {
    const entry = getStylePlugin(effectiveSelectedId) ?? allPlugins[0];
    const bundle = getStyleRuntimeBundle(entry.id);
    const parsed = parsePluginSchema(entry.id);
    return { entry, bundle, parsed };
  }, [effectiveSelectedId, allPlugins]);

  return (
    <div className="space-y-6">
      {/* 紧凑顶部筛选与动作 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="筛选插件来源"
          className="inline-flex items-center gap-1 p-1 bg-[#F1EFE9] rounded-lg self-start"
        >
          {(
            [
              { id: 'all', label: `全部 (${allPlugins.length})` },
              {
                id: 'custom-svg',
                label: `自研矢量 (${allPlugins.filter((p) => p.source === 'custom-svg').length})`,
              },
              {
                id: 'dicebear',
                label: `外部适配 (${allPlugins.filter((p) => p.source !== 'custom-svg').length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={sourceFilter === tab.id}
              onClick={() => setSourceFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                sourceFilter === tab.id
                  ? 'bg-[#FFFFFF] text-[#121210] shadow-xs'
                  : 'text-[#57544F] hover:text-[#121210]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => openStyleMonograph(effectiveSelectedId)}
            className="px-3.5 py-2 text-xs font-medium text-[#121210] bg-[#FFFFFF] border border-[#E4E2DC] hover:border-[#121210] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            参数规格
          </button>
          <button
            type="button"
            onClick={() => openInStudio(effectiveSelectedId)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#121210] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>在图形库打开</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 主从分栏列表 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E4E2DC] rounded-2xl p-2.5 max-h-[520px] overflow-y-auto space-y-0.5">
          {visiblePlugins.map((style) => {
            const active = style.id === effectiveSelectedId;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => setSelectedStyleId(style.id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                  active ? 'bg-[#EFF4FF] text-[#1D4ED8]' : 'hover:bg-[#F8F7F4] text-[#121210]'
                }`}
              >
                  <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{style.displayName}</p>
                  <p className="text-xs text-[#57544F] truncate">
                    {style.creator ?? style.sourceLabel} · <span className="font-mono">{style.packageName}</span>
                  </p>
                </div>
                <span className="text-xs text-[#8A867E] shrink-0 whitespace-nowrap">
                  {style.movementLabel}
                </span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E4E2DC] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-[#E4E2DC]">
            <div className="w-24 h-24 rounded-xl overflow-hidden border border-[#E4E2DC] shrink-0">
              <AvatarCanvas
                styleId={effectiveSelectedId}
                seed={selectedData.entry.recommendedSeeds[0]}
                backgroundColor={[selectedData.entry.featuredBackground]}
                alt={selectedData.entry.displayName}
                className="w-full h-full"
              />
            </div>

            <div className="space-y-1.5 min-w-0">
              <p className="font-mono text-xs text-[#1D4ED8]">{selectedData.entry.packageName}</p>
              <h3 className="font-editorial text-2xl font-medium text-[#121210]">
                {selectedData.entry.displayName}
              </h3>
              <p className="text-xs text-[#57544F]">
                创作者：{selectedData.entry.creator ?? selectedData.bundle.meta.creator ?? 'VectorKit'} · 协议：
                {selectedData.bundle.meta.license?.name ?? 'MIT'} · 组合空间：
                <span className="tabular-nums">{selectedData.parsed.totalCombinationsLabel}</span>
              </p>
              {selectedData.entry.capabilities && selectedData.entry.capabilities.length > 0 && (
                <p className="text-xs text-[#8A867E] font-mono">
                  依赖能力：{selectedData.entry.capabilities.join(' · ')}
                </p>
              )}
            </div>
          </div>

          <p className="text-sm text-[#57544F] leading-relaxed">
            {selectedData.entry.curatorialNote}
          </p>

          <div className="space-y-2.5">
            <h4 className="text-xs font-medium text-[#57544F]">
              Schema 暴露的参数维度（共{' '}
              <span className="tabular-nums">
                {selectedData.parsed.variants.length + selectedData.parsed.colors.length}
              </span>{' '}
              项）
            </h4>
            {selectedData.parsed.variants.length === 0 &&
            selectedData.parsed.colors.length === 0 ? (
              <p className="text-xs text-[#57544F] p-4 bg-[#F8F7F4] rounded-xl">
                此插件主要依靠基础 seed、backgroundColor 与数值滑块驱动算法生成。
              </p>
            ) : (
              <div className="divide-y divide-[#E4E2DC] border border-[#E4E2DC] rounded-xl overflow-hidden">
                {selectedData.parsed.variants.slice(0, 8).map((v) => (
                  <div
                    key={v.key}
                    className="px-4 py-2.5 flex items-center justify-between text-xs bg-[#FFFFFF]"
                  >
                    <span className="font-mono text-[#121210]">{v.key}</span>
                    <span className="text-[#57544F] tabular-nums">
                      {v.label} · {v.options.length} 项
                    </span>
                  </div>
                ))}
                {selectedData.parsed.colors.slice(0, 4).map((c) => (
                  <div
                    key={c.key}
                    className="px-4 py-2.5 flex items-center justify-between text-xs bg-[#F8F7F4]"
                  >
                    <span className="font-mono text-[#121210]">{c.key}</span>
                    <span className="text-[#57544F] tabular-nums">
                      {c.label} · {c.presets.length} 色
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
