import { ArrowRight, Box, Layers, Package } from 'lucide-react';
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

export function ModuleTaxonomyView() {
  const { openInStudio, openStyleMonograph } = useAppRouter();
  const inspectorPlugins = useMemo(() => getInspectorStylePlugins(), []);
  const [selectedStyleId, setSelectedStyleId] = useState<SvgStyleId>('lorelei');

  const selectedData = useMemo(() => {
    const entry = getStylePlugin(selectedStyleId) ?? inspectorPlugins[0];
    const bundle = getStyleRuntimeBundle(entry.id);
    const parsed = parsePluginSchema(entry.id);
    return { entry, bundle, parsed };
  }, [selectedStyleId, inspectorPlugins]);

  return (
    <div className="space-y-16">
      {/* Section 1: 3-Tier Plugin Architecture */}
      <section className="space-y-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs tracking-wider text-[#57544F]">01. 独立引擎与分层机制</p>
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#121210]">
            自研角色引擎、拆分 JSON 素材层与多源插件总线
          </h2>
          <p className="text-sm sm:text-base text-[#57544F] leading-relaxed">
            渲染算法、风格 JSON 配置、SVG 素材和外部开源库彻底解耦。新增一套风格只需添加对应的 JSON 配置与素材模块，不需要改写引擎或页面代码。
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-[#FFFFFF] border border-[#E4E2DC] rounded-2xl space-y-4">
            <div className="w-10 h-10 rounded-xl bg-[#F1EFE9] flex items-center justify-center text-[#121210]">
              <Package className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <p className="font-mono text-xs text-[#1D4ED8]">packages/character-engine</p>
              <h3 className="font-editorial text-xl font-medium text-[#121210]">
                自研参数化角色引擎
              </h3>
              <p className="text-sm text-[#57544F] leading-relaxed">
                纯 TypeScript 核心库，零 UI 依赖。负责标准骨骼运动学、相机视口裁切（半身 / 全身）、色彩解析、图层合成、兼容性校验与确定性 SVG 序列化。
              </p>
            </div>
            <div className="pt-3 border-t border-[#E4E2DC] text-xs text-[#57544F]">
              职责：算子 · 骨骼 · 合成 · 导出
            </div>
          </div>

          <div className="p-6 bg-[#FFFFFF] border border-[#E4E2DC] rounded-2xl space-y-4">
            <div className="w-10 h-10 rounded-xl bg-[#F1EFE9] flex items-center justify-center text-[#121210]">
              <Layers className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <p className="font-mono text-xs text-[#1D4ED8]">packages/character-data</p>
              <h3 className="font-editorial text-xl font-medium text-[#121210]">
                拆分 JSON 配置与 SVG 素材库
              </h3>
              <p className="text-sm text-[#57544F] leading-relaxed">
                将一级分类、二级风格（<code className="font-mono text-xs">style</code> / <code className="font-mono text-xs">palette</code> / <code className="font-mono text-xs">compatibility</code> JSON）、Manifest 清单与模块化 SVG 部件独立维护，当前包含 4 大分类、8 套风格、225 项资产。
              </p>
            </div>
            <div className="pt-3 border-t border-[#E4E2DC] text-xs text-[#57544F]">
              分层：分类 → 风格 JSON → Manifest 素材
            </div>
          </div>

          <div className="p-6 bg-[#FFFFFF] border border-[#E4E2DC] rounded-2xl space-y-4">
            <div className="w-10 h-10 rounded-xl bg-[#F1EFE9] flex items-center justify-center text-[#121210]">
              <Box className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <p className="font-mono text-xs text-[#1D4ED8]">src/lib/styleEngine</p>
              <h3 className="font-editorial text-xl font-medium text-[#121210]">
                多源 SVG 插件总线与适配器
              </h3>
              <p className="text-sm text-[#57544F] leading-relaxed">
                通过统一 <code className="font-mono text-xs">{'{ meta, schema, create }'}</code> 契约调度所有矢量源。<code className="font-mono text-xs">@dicebear/*</code> 仅作为外部开源适配器之一与自研 SVG 风格并列挂载，可随时替换或扩展。
              </p>
            </div>
            <div className="pt-3 border-t border-[#E4E2DC] text-xs text-[#57544F]">
              接口：<code className="font-mono">registerStylePlugin()</code>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Package & Schema Inspector */}
      <section className="space-y-6 pt-10 border-t border-[#E4E2DC]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs tracking-wider text-[#57544F]">02. 交互式插件解剖台</p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#121210]">
              点击任意注册插件，检视其适配来源与 Schema 结构
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => openStyleMonograph(selectedStyleId)}
              className="px-4 py-2 text-xs font-medium text-[#121210] bg-[#FFFFFF] border border-[#E4E2DC] hover:border-[#121210] rounded-lg transition-colors cursor-pointer"
            >
              查看参数规格
            </button>
            <button
              type="button"
              onClick={() => openInStudio(selectedStyleId)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#121210] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
            >
              <span>打开调试</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Package Selector List */}
          <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E4E2DC] rounded-2xl p-3 max-h-[540px] overflow-y-auto space-y-1">
            {inspectorPlugins.map((style) => {
              const active = style.id === selectedStyleId;
              const bundle = getStyleRuntimeBundle(style.id);
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setSelectedStyleId(style.id)}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EFF4FF] text-[#1D4ED8]'
                      : 'hover:bg-[#F8F7F4] text-[#121210]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {style.displayName} · {style.sourceLabel}
                    </p>
                    <p className="text-xs font-mono text-[#8A867E] truncate">
                      {style.packageName}
                    </p>
                  </div>
                  <span className="text-[11px] text-[#57544F] shrink-0 whitespace-nowrap">
                    {bundle.meta.license?.name ?? 'MIT'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Live Module Anatomy */}
          <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E4E2DC] rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-[#E4E2DC]">
              <div className="w-24 h-24 rounded-2xl overflow-hidden border border-[#E4E2DC] shrink-0">
                <AvatarCanvas
                  styleId={selectedStyleId}
                  seed={selectedData.entry.recommendedSeeds[0]}
                  backgroundColor={[selectedData.entry.featuredBackground]}
                  alt={selectedData.entry.displayName}
                  className="w-full h-full"
                />
              </div>

              <div className="space-y-1.5 min-w-0">
                <p className="font-mono text-xs text-[#1D4ED8]">
                  {selectedData.entry.packageName}
                </p>
                <h3 className="font-editorial text-2xl font-medium text-[#121210]">
                  {selectedData.entry.displayName}
                </h3>
                <p className="text-xs text-[#57544F]">
                  原作者：{selectedData.bundle.meta.creator ?? 'DiceBear'} · 协议：
                  {selectedData.bundle.meta.license?.name ?? 'MIT'} · 空间容量：
                  <span className="tabular-nums">{selectedData.parsed.totalCombinationsLabel}</span>
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-medium text-[#57544F] mb-2">
                  模块导出成员 Exports
                </h4>
                <div className="grid grid-cols-3 gap-3 text-xs font-mono">
                  <div className="p-3 bg-[#F8F7F4] rounded-xl border border-[#E4E2DC]">
                    <p className="font-semibold text-[#121210]">meta</p>
                    <p className="text-[#57544F] mt-1">作者 / 许可 / 来源</p>
                  </div>
                  <div className="p-3 bg-[#F8F7F4] rounded-xl border border-[#E4E2DC]">
                    <p className="font-semibold text-[#121210]">schema</p>
                    <p className="text-[#57544F] mt-1 tabular-nums">
                      {selectedData.parsed.variants.length + selectedData.parsed.colors.length} 项属性定义
                    </p>
                  </div>
                  <div className="p-3 bg-[#F8F7F4] rounded-xl border border-[#E4E2DC]">
                    <p className="font-semibold text-[#121210]">create()</p>
                    <p className="text-[#57544F] mt-1">SVG 图层构造器</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-medium text-[#57544F] mb-2">
                  Schema 声明的可定制维度
                </h4>
                {selectedData.parsed.variants.length === 0 &&
                selectedData.parsed.colors.length === 0 ? (
                  <p className="text-xs text-[#57544F] p-3.5 bg-[#F8F7F4] rounded-xl border border-[#E4E2DC]">
                    此模块主要依赖核心引擎的 seed、backgroundColor 等基础属性进行纯算法生成。
                  </p>
                ) : (
                  <div className="divide-y divide-[#E4E2DC] border border-[#E4E2DC] rounded-xl overflow-hidden">
                    {selectedData.parsed.variants.slice(0, 6).map((v) => (
                      <div
                        key={v.key}
                        className="px-4 py-2.5 flex items-center justify-between text-xs bg-[#FFFFFF]"
                      >
                        <span className="font-mono text-[#121210]">{v.key}</span>
                        <span className="text-[#57544F] tabular-nums">
                          {v.label} · {v.options.length} 个枚举变体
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
                          {c.label} · {c.presets.length} 个预设色值
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
