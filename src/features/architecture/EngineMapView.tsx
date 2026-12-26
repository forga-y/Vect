import { ArrowRight, Box, Layers, Package, Plug } from 'lucide-react';
import { useState } from 'react';
import {
  DIAGNOSTIC_GUIDES,
  ENGINE_NODES,
  type DiagnosticGuideItem,
  type EngineNodeId,
} from './architectureData';

interface EngineMapViewProps {
  onNavigateNodeAction: (target: 'xray' | 'registry' | 'studio-couture' | 'character') => void;
  onJumpToDiagnosis: (item: DiagnosticGuideItem) => void;
}

const NODE_ICONS: Record<EngineNodeId, typeof Box> = {
  vectorCore: Box,
  domainKit: Package,
  stylePacks: Layers,
  webHost: Plug,
};

export function EngineMapView({ onNavigateNodeAction, onJumpToDiagnosis }: EngineMapViewProps) {
  const [activeNodeId, setActiveNodeId] = useState<EngineNodeId>('stylePacks');
  const activeNode = ENGINE_NODES.find((n) => n.id === activeNodeId) ?? ENGINE_NODES[0];
  const coreNode = ENGINE_NODES[0];
  const engineBranches = ENGINE_NODES.slice(1);

  return (
    <div className="space-y-14">
      {/* 1. 开放平台四层架构关系图 */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 space-y-4">
          <div className="space-y-1">
            <h2 className="font-editorial text-2xl font-medium text-[#121210]">
              1 个开源引擎 · 统一 StylePack 创作者风格包协议
            </h2>
            <p className="text-sm text-[#57544F] leading-relaxed">
              角色、高定时装、海报与社区作品共用同一个引擎内核；差异只在于风格包按需选用的能力。
            </p>
          </div>

          {/* 顶层统一运行时节点 */}
          <div className="pt-2 space-y-3">
            {(() => {
              const Icon = NODE_ICONS[coreNode.id];
              const isSelected = activeNodeId === coreNode.id;
              return (
                <button
                  type="button"
                  onClick={() => setActiveNodeId(coreNode.id)}
                  className={`w-full text-left p-5 rounded-2xl border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#FFFFFF] border-[#1D4ED8]'
                      : 'bg-[#FFFFFF] border-[#E4E2DC] hover:border-[#121210]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs text-[#57544F]">{coreNode.tier}</p>
                      <p className="text-base font-medium text-[#121210]">{coreNode.title}</p>
                      <p className="font-mono text-xs text-[#1D4ED8] truncate">
                        {coreNode.packagePath}
                      </p>
                    </div>
                    <Icon
                      className={`w-5 h-5 shrink-0 ${
                        isSelected ? 'text-[#1D4ED8]' : 'text-[#57544F]'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })()}

            {/* 连接线语义指示 */}
            <div className="flex items-center justify-center py-1 text-xs text-[#8A867E]">
              <span className="h-5 w-px bg-[#D5D1C8]" aria-hidden="true" />
              <span className="px-3">统一 StylePack 协议 · 按需声明能力</span>
              <span className="h-5 w-px bg-[#D5D1C8]" aria-hidden="true" />
            </div>

            {/* 3 个并行具体实现引擎 */}
            <div className="space-y-2.5">
              {engineBranches.map((node) => {
                const Icon = NODE_ICONS[node.id];
                const isSelected = activeNodeId === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setActiveNodeId(node.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer flex items-center justify-between gap-4 ${
                      isSelected
                        ? 'bg-[#FFFFFF] border-[#1D4ED8]'
                        : 'bg-[#FFFFFF] border-[#E4E2DC] hover:border-[#121210]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-[#EFF4FF] text-[#1D4ED8]'
                            : 'bg-[#F8F7F4] text-[#57544F]'
                        }`}
                      >
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#121210] truncate">{node.title}</p>
                        <p className="text-xs text-[#57544F] truncate">
                          {node.tier} · <span className="font-mono">{node.packagePath}</span>
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isSelected ? 'text-[#1D4ED8] translate-x-0.5' : 'text-[#8A867E]'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 右侧聚焦详情检查器（单层容器，留白分隔） */}
        <aside className="lg:col-span-6 bg-[#FFFFFF] border border-[#E4E2DC] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2 pb-5 border-b border-[#E4E2DC]">
            <p className="text-xs text-[#57544F]">
              {activeNode.tier} · 维护者：{activeNode.ownerRole}
            </p>
            <h3 className="font-editorial text-2xl font-medium text-[#121210]">
              {activeNode.title}
            </h3>
            <p className="text-sm text-[#57544F] leading-relaxed">{activeNode.summary}</p>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-medium text-[#57544F]">核心实现机制</h4>
            <ul className="space-y-2 text-sm text-[#121210]">
              {activeNode.mechanisms.map((item) => (
                <li key={item} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="text-[#8A867E] select-none" aria-hidden="true">·</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-[#E4E2DC]">
            <div className="flex items-center justify-between gap-4">
              <h4 className="text-xs font-medium text-[#57544F]">关键源码与数据文件</h4>
              <span className="text-xs text-[#8A867E]">{activeNode.boundary}</span>
            </div>
            <div className="space-y-1.5 font-mono text-xs text-[#121210]">
              {activeNode.fileExamples.map((path) => (
                <p key={path} className="py-1.5 px-3 rounded-lg bg-[#F8F7F4] truncate">
                  {path}
                </p>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => onNavigateNodeAction(activeNode.ctaTarget)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#121210] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{activeNode.ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </aside>
      </section>

      {/* 2. 新手 / 开发者常见问题归因速查（点击直达图层透视） */}
      <section className="pt-10 border-t border-[#E4E2DC] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-editorial text-2xl font-medium text-[#121210]">
              画面不对时，该查哪一层？
            </h2>
            <p className="text-sm text-[#57544F]">
              选择对应现象，直接跳转到「图层透视」隔离出真实负责该问题的 SVG 图层与骨骼点。
            </p>
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E4E2DC] rounded-2xl overflow-hidden divide-y divide-[#E4E2DC]">
          {DIAGNOSTIC_GUIDES.map((item) => (
            <button
              key={item.symptom}
              type="button"
              onClick={() => onJumpToDiagnosis(item)}
              className="w-full px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-left hover:bg-[#F8F7F4] transition-colors cursor-pointer"
            >
              <div className="space-y-1 min-w-0 md:max-w-[46%]">
                <p className="text-sm font-medium text-[#121210]">{item.symptom}</p>
                <p className="text-xs text-[#57544F] leading-relaxed">{item.solution}</p>
              </div>
              <div className="flex items-center justify-between md:justify-end gap-6 shrink-0">
                <div className="text-left md:text-right">
                  <p className="text-xs font-medium text-[#121210]">{item.causeLayer}</p>
                  <p className="font-mono text-xs text-[#8A867E]">{item.ownerFile}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] whitespace-nowrap shrink-0">
                  <span>透视定位</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
