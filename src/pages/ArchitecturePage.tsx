import { useState } from 'react';
import { useAppRouter } from '../app/RouterProvider';
import { EngineMapView } from '../features/architecture/EngineMapView';
import { LayerXrayView } from '../features/architecture/LayerXrayView';
import { PluginRegistryView } from '../features/architecture/PluginRegistryView';
import type {
  ArchitectureTab,
  DiagnosticGuideItem,
  XrayLayerKey,
} from '../features/architecture/architectureData';

const ARCH_TABS: Array<{ id: ArchitectureTab; label: string; desc: string }> = [
  { id: 'overview', label: '全局机制', desc: '1 个开源引擎 · 统一创作者 StylePack 协议' },
  { id: 'xray', label: '图层透视', desc: '逐层拆解真实 SVG 与骨骼点' },
  { id: 'registry', label: '风格包清单', desc: '按创作者与依赖能力浏览全部 StylePack' },
];

export function ArchitecturePage() {
  const { openInStudio, openInCharacterStudio } = useAppRouter();
  const [activeTab, setActiveTab] = useState<ArchitectureTab>('overview');
  const [xraySeed, setXraySeed] = useState<{
    key: number;
    layer: XrayLayerKey;
    preset: 'full' | 'bare' | 'outfit' | 'joints';
  }>({ key: 0, layer: 'mannequin', preset: 'joints' });

  const handleJumpToDiagnosis = (item: DiagnosticGuideItem) => {
    setXraySeed((prev) => ({
      key: prev.key + 1,
      layer: item.focusLayer,
      preset: item.preset,
    }));
    setActiveTab('xray');
  };

  const handleNodeAction = (target: 'xray' | 'registry' | 'studio-couture' | 'character') => {
    if (target === 'xray') {
      setActiveTab('xray');
      return;
    }
    if (target === 'registry') {
      setActiveTab('registry');
      return;
    }
    if (target === 'studio-couture') {
      openInStudio('coutureCroquis');
      return;
    }
    openInCharacterStudio();
  };

  return (
    <div className="max-w-[1280px] mx-auto px-6 pt-10 pb-16 space-y-8">
      {/* 精简克制的页面头部 + 3 视图分段切换（渐进式披露，拒绝平铺） */}
      <header className="pb-6 border-b border-[#E4E2DC] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs text-[#57544F]">引擎分层 · 实时透视 · 问题归因</p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#121210] tracking-tight text-balance">
            架构与底层渲染机制
          </h1>
          <p className="text-sm text-[#57544F] leading-relaxed">
            {ARCH_TABS.find((t) => t.id === activeTab)?.desc}
          </p>
        </div>

        <nav
          role="tablist"
          aria-label="架构视图切换"
          className="inline-flex items-center gap-1 p-1 bg-[#F1EFE9] rounded-xl self-start lg:self-auto"
        >
          {ARCH_TABS.map((tab) => {
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FFFFFF] text-[#121210] shadow-xs'
                    : 'text-[#57544F] hover:text-[#121210]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* 单一聚焦视图区 */}
      {activeTab === 'overview' && (
        <EngineMapView
          onNavigateNodeAction={handleNodeAction}
          onJumpToDiagnosis={handleJumpToDiagnosis}
        />
      )}

      {activeTab === 'xray' && (
        <LayerXrayView
          key={xraySeed.key}
          initialFocusLayer={xraySeed.layer}
          initialPreset={xraySeed.preset}
        />
      )}

      {activeTab === 'registry' && <PluginRegistryView />}
    </div>
  );
}
