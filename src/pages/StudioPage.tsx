import {
  BookmarkPlus,
  Check,
  Dices,
  Download,
  Eye,
  Grid,
  Layers,
  Palette,
  RotateCcw,
  Share2,
  Sliders,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { createInitialStudioState, useAppRouter } from '../app/RouterProvider';
import { AvatarCanvas } from '../components/AvatarCanvas';
import { ResizableSidePanel } from '../components/ResizableSidePanel';
import { POETIC_SEEDS } from '../data/stylesCatalog';
import { ColorPalettePicker } from '../features/studio/ColorPalettePicker';
import { ExportAndCodePanel } from '../features/studio/ExportAndCodePanel';
import { SeedAndFramePanel } from '../features/studio/SeedAndFramePanel';
import { TraitInspector } from '../features/studio/TraitInspector';
import { useLocalArchive } from '../hooks/useLocalArchive';
import {
  getStylePlugin,
  getStyleRuntimeBundle,
  getUniversalStudioPlugins,
  parsePluginSchema,
  renderPluginFromState,
  resolvePluginDomain,
  VECTOR_DOMAIN_META,
  type VectorDomainId,
} from '../lib/styleEngine';
import type { AvatarCoreOptions, SvgStyleId } from '../types/avatar';
import { downloadSvgFile } from '../utils/export';
import {
  buildInspectorConfig,
  RIG_VIEWPORT_CONTROL_KEYS,
  type StudioStepId,
} from '../utils/inspectorConfig';

const STEP_ICONS: Record<StudioStepId, typeof Sliders> = {
  seed: Sliders,
  traits: Layers,
  colors: Palette,
  export: Share2,
};

const LEFT_PANEL_BOUNDS = {
  defaultWidth: 264,
  minWidth: 210,
  maxWidth: 400,
  collapseThreshold: 152,
} as const;

const RIGHT_PANEL_BOUNDS = {
  defaultWidth: 360,
  minWidth: 296,
  maxWidth: 540,
  collapseThreshold: 220,
} as const;

export function StudioPage() {
  const {
    activeStudioState,
    setActiveStudioState,
    openStyleMonograph,
    openCommandPalette,
    navigate,
  } = useAppRouter();
  const { saveWork } = useLocalArchive();
  const inspectorScrollRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState<StudioStepId>('traits');
  const [checkerboard, setCheckerboard] = useState(false);
  const [quickSaved, setQuickSaved] = useState(false);
  const [domainFilter, setDomainFilter] = useState<VectorDomainId>('all');

  const studioAll = useMemo(() => getUniversalStudioPlugins().all, []);
  const orderedPlugins = useMemo(() => {
    const rank = (source: string) => (source === 'custom-svg' ? 0 : 1);
    return [...studioAll].sort((a, b) => rank(a.source) - rank(b.source));
  }, [studioAll]);

  const railDomains = useMemo(
    () => VECTOR_DOMAIN_META.filter((d) => d.id !== 'character'),
    []
  );

  const visibleRailPlugins = useMemo(() => {
    if (domainFilter === 'all') return orderedPlugins;
    return orderedPlugins.filter((p) => resolvePluginDomain(p) === domainFilter);
  }, [domainFilter, orderedPlugins]);

  const entry =
    getStylePlugin(activeStudioState.styleId) ??
    getStylePlugin('coutureCroquis') ??
    orderedPlugins[0];
  useMemo(() => getStyleRuntimeBundle(entry.id), [entry.id]);
  const parsedSchema = useMemo(() => parsePluginSchema(entry.id), [entry.id]);
  const inspectorConfig = useMemo(
    () => buildInspectorConfig(entry, parsedSchema),
    [entry, parsedSchema]
  );
  const resolvedStep: StudioStepId = inspectorConfig.tabs.some((t) => t.id === activeStep)
    ? activeStep
    : inspectorConfig.defaultStep;
  const rendered = useMemo(() => renderPluginFromState(activeStudioState), [activeStudioState]);
  const manualOverrideCount = Object.keys(activeStudioState.traits).filter(
    (k) => !RIG_VIEWPORT_CONTROL_KEYS.has(k)
  ).length;
  const hasRigCapability = Boolean(entry.capabilities?.includes('rig'));
  const hasViewModeProp = parsedSchema.variants.some((v) => v.key === 'viewMode');
  const hasRenderModeProp = parsedSchema.variants.some((v) => v.key === 'renderMode');

  const viewportModeKey = hasViewModeProp ? 'viewMode' : hasRenderModeProp ? 'renderMode' : null;
  const viewportModes = hasViewModeProp
    ? [
        { id: 'full', label: '精绘成稿' },
        { id: 'mannequin', label: '素白底模' },
        { id: 'outfit', label: '服装蓝图' },
      ]
    : hasRenderModeProp
      ? [
          { id: 'characterColor', label: '精绘彩稿' },
          { id: 'clayWhite', label: '素白底模' },
          { id: 'lineSketch', label: '矢量墨线' },
        ]
      : [];

  const activeViewportMode = viewportModeKey
    ? (Array.isArray(activeStudioState.traits[viewportModeKey])
        ? (activeStudioState.traits[viewportModeKey] as string[])[0]
        : undefined) ??
      (typeof rendered.extra[viewportModeKey] === 'string'
        ? (rendered.extra[viewportModeKey] as string)
        : viewportModes[0]?.id)
    : undefined;

  const hasRigJointToggle = parsedSchema.booleans.some((b) => b.key === 'showRigJoints');
  const hasGuidesToggle = parsedSchema.booleans.some((b) => b.key === 'showGuides');
  const rigOverlayKey = hasRigJointToggle
    ? 'showRigJoints'
    : hasGuidesToggle
      ? 'showGuides'
      : null;
  const showRigOverlay = rigOverlayKey
    ? activeStudioState.traits[rigOverlayKey] === true
    : false;

  const handleStyleSwitch = (nextStyleId: SvgStyleId) => {
    const nextEntry = getStylePlugin(nextStyleId);
    if (!nextEntry) return;
    setActiveStudioState((prev) => ({
      styleId: nextStyleId,
      core: {
        ...prev.core,
        backgroundColor: [nextEntry.featuredBackground],
      },
      traits: {},
    }));
  };

  const handleChangeCore = (patch: Partial<AvatarCoreOptions>) => {
    setActiveStudioState((prev) => ({
      ...prev,
      core: { ...prev.core, ...patch },
    }));
  };

  const handleChangeTrait = (key: string, value: unknown) => {
    setActiveStudioState((prev) => {
      const nextTraits = { ...prev.traits };
      if (value === undefined) {
        delete nextTraits[key];
      } else {
        nextTraits[key] = value;
      }
      return { ...prev, traits: nextTraits };
    });
  };

  const handleResetAll = () => {
    setActiveStudioState(createInitialStudioState(entry.id, entry.recommendedSeeds[0]));
  };

  const handleQuickDice = () => {
    const base = POETIC_SEEDS[Math.floor(Math.random() * POETIC_SEEDS.length)];
    handleChangeCore({ seed: `${base}-${Math.floor(Math.random() * 900 + 100)}` });
  };

  const handleClearManualTraits = () => {
    setActiveStudioState((prev) => {
      const preserved: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(prev.traits)) {
        if (RIG_VIEWPORT_CONTROL_KEYS.has(k)) preserved[k] = v;
      }
      return { ...prev, traits: preserved };
    });
  };

  const handleQuickSave = () => {
    saveWork(`${entry.displayName} · ${activeStudioState.core.seed}`, activeStudioState);
    setQuickSaved(true);
    setTimeout(() => setQuickSaved(false), 1800);
  };

  const activeDomainLabel =
    VECTOR_DOMAIN_META.find((d) => d.id === resolvePluginDomain(entry))?.label ??
    entry.movementLabel;

  return (
    <div className="min-h-[calc(100vh-4rem)] flex bg-[#F5F4F0] overflow-x-clip">
      {/* 左侧可拖拽缩放与阈值折叠风格栏 */}
      <ResizableSidePanel
        edge="left"
        title="风格库"
        bounds={LEFT_PANEL_BOUNDS}
        storageKey="vectorkit:studio-left-panel"
        responsiveClassName="hidden lg:flex"
        header={
          <div className="px-4 py-3 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#121210] tabular-nums truncate">
              风格库 ({visibleRailPlugins.length})
            </span>
            <button
              type="button"
              onClick={openCommandPalette}
              className="text-xs text-[#8A857C] hover:text-[#121210] font-mono cursor-pointer shrink-0"
            >
              ⌘K
            </button>
          </div>
        }
      >
        {/* 门类筛选区 */}
        <div className="px-3 py-2.5 border-b border-[#E4E2DC] flex flex-wrap gap-1 shrink-0">
          {railDomains.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDomainFilter(d.id)}
              className={`px-2 py-1 text-xs rounded-md transition-colors cursor-pointer ${
                domainFilter === d.id
                  ? 'bg-[#121210] text-white font-medium'
                  : 'text-[#57544F] hover:bg-[#F1EFE9] hover:text-[#121210]'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        {/* 缩略图风格切换列表 */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {visibleRailPlugins.map((plugin) => {
            const isActive = plugin.id === entry.id;
            return (
              <button
                key={plugin.id}
                type="button"
                onClick={() => handleStyleSwitch(plugin.id)}
                className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'hover:bg-[#F8F7F4] text-[#121210]'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-lg overflow-hidden shrink-0 border ${
                    isActive ? 'border-[#1D4ED8]' : 'border-[#E4E2DC]'
                  }`}
                >
                  <AvatarCanvas
                    styleId={plugin.id}
                    seed={plugin.recommendedSeeds[0] ?? 'VectorKit'}
                    backgroundColor={[plugin.featuredBackground]}
                    alt={plugin.displayName}
                    className="w-full h-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium truncate">{plugin.displayName}</div>
                  <div
                    className={`text-[11px] truncate ${
                      isActive ? 'text-[#1D4ED8]/80' : 'text-[#8A857C]'
                    }`}
                  >
                    {plugin.zhName}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </ResizableSidePanel>

      {/* Center Frameless Canvas Stage */}
      <section className="flex-1 min-w-0 flex flex-col justify-between">
        {/* Minimal Floating Top Strip */}
        <div className="px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-editorial text-xl sm:text-2xl font-medium text-[#121210] truncate">
              {entry.displayName}
            </h1>
            <p className="text-xs text-[#57544F] truncate">
              {activeDomainLabel} · {entry.creator ?? 'VectorKit'} · {entry.zhName}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openCommandPalette}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#FFFFFF] border border-[#E4E2DC] rounded-lg text-[#121210] cursor-pointer"
            >
              切换风格
            </button>
            <button
              type="button"
              onClick={() => openStyleMonograph(entry.id, activeStudioState.core.seed)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#FFFFFF] border border-[#E4E2DC] hover:border-[#121210] rounded-lg text-[#121210] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>规格</span>
            </button>
          </div>
        </div>

        {/* Center Artwork Plinth */}
        <div className="flex-1 flex items-center justify-center px-6 py-4">
          <div className="w-full flex flex-col items-center gap-4">
            {hasRigCapability && viewportModeKey && viewportModes.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                <div
                  role="group"
                  aria-label="素体与画布视口模式"
                  className="inline-flex items-center gap-1 p-1 bg-[#FFFFFF] border border-[#E4E2DC] rounded-xl"
                >
                  {viewportModes.map((mode) => {
                    const isActive = activeViewportMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() =>
                          handleChangeTrait(
                            viewportModeKey,
                            mode.id === viewportModes[0]?.id ? undefined : [mode.id]
                          )
                        }
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-[#121210] text-white'
                            : 'text-[#57544F] hover:text-[#121210] hover:bg-[#F8F7F4]'
                        }`}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>

                {rigOverlayKey && (
                  <button
                    type="button"
                    aria-pressed={showRigOverlay}
                    onClick={() => handleChangeTrait(rigOverlayKey, !showRigOverlay)}
                    className={`px-3 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      showRigOverlay
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                        : 'bg-[#FFFFFF] text-[#57544F] border-[#E4E2DC] hover:border-[#121210] hover:text-[#121210]'
                    }`}
                  >
                    骨骼与挂点
                  </button>
                )}
              </div>
            )}

            <div
              className={`w-full rounded-2xl overflow-hidden border border-[#E4E2DC] bg-[#FFFFFF] shadow-xs ${
                entry.id === 'coutureCroquis'
                  ? 'aspect-[420/580] max-w-[380px]'
                  : 'aspect-square max-w-[460px]'
              }`}
            >
              <AvatarCanvas
                state={activeStudioState}
                alt={`${entry.displayName} 实时画布`}
                showCheckerboard={checkerboard}
                className="w-full h-full"
              />
            </div>

            {manualOverrideCount > 0 && (
              <div className="flex items-center gap-3 text-xs text-[#57544F]">
                <span>
                  已固定 <strong className="text-[#121210] font-medium tabular-nums">{manualOverrideCount}</strong> 项参数
                </span>
                <button
                  type="button"
                  onClick={handleClearManualTraits}
                  className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>恢复随机</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Modern Floating Bottom Command Dock */}
        <div className="px-6 pb-6 flex justify-center">
          <div className="flex flex-wrap items-center gap-2 p-2 bg-[#FFFFFF]/95 backdrop-blur-sm border border-[#E4E2DC] rounded-2xl shadow-sm max-w-full">
            <input
              type="text"
              aria-label="当前画布种子"
              value={activeStudioState.core.seed}
              onChange={(e) => handleChangeCore({ seed: e.target.value })}
              placeholder="输入种子..."
              className="w-36 sm:w-44 h-9 px-3 text-xs font-mono bg-[#F8F7F4] text-[#121210] rounded-lg border border-transparent focus:border-[#1D4ED8] focus:bg-[#FFFFFF] focus:outline-none"
            />

            <button
              type="button"
              onClick={handleQuickDice}
              aria-label="随机换种子"
              className="h-9 inline-flex items-center gap-1.5 px-3 text-xs font-medium bg-[#F1EFE9] hover:bg-[#E4E2DC] text-[#121210] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Dices className="w-3.5 h-3.5" aria-hidden="true" />
              <span>换种</span>
            </button>

            <button
              type="button"
              onClick={() => setCheckerboard((prev) => !prev)}
              aria-label="切换透明网格"
              className={`h-9 inline-flex items-center gap-1.5 px-3 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                checkerboard
                  ? 'bg-[#121210] text-white'
                  : 'bg-[#F8F7F4] text-[#57544F] hover:text-[#121210]'
              }`}
            >
              <Grid className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">网格</span>
            </button>

            <button
              type="button"
              onClick={handleQuickSave}
              className="h-9 inline-flex items-center gap-1.5 px-3 text-xs font-medium bg-[#F8F7F4] hover:bg-[#F1EFE9] text-[#121210] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              {quickSaved ? (
                <Check className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
              ) : (
                <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{quickSaved ? '已收藏' : '收藏'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                downloadSvgFile(rendered.svg, `${entry.id}-${activeStudioState.core.seed}.svg`)
              }
              className="h-9 inline-flex items-center gap-1.5 px-3.5 text-xs font-medium bg-[#121210] hover:bg-[#1D4ED8] text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>导出 SVG</span>
            </button>
          </div>
        </div>
      </section>

      {/* 右侧可拖拽缩放与阈值折叠参数面板 */}
      <ResizableSidePanel
        edge="right"
        title="参数面板"
        bounds={RIGHT_PANEL_BOUNDS}
        storageKey="vectorkit:studio-right-panel"
        responsiveClassName="hidden lg:flex"
        headerClassName="bg-[#F8F7F4]"
        header={
          <div
            role="tablist"
            aria-label="参数检视器"
            className={`grid ${
              inspectorConfig.tabs.length === 3 ? 'grid-cols-3' : 'grid-cols-4'
            } pl-2 pt-2 gap-1`}
          >
            {inspectorConfig.tabs.map((step) => {
              const Icon = STEP_ICONS[step.id];
              const active = resolvedStep === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  title={step.description}
                  aria-selected={active}
                  onClick={() => setActiveStep(step.id)}
                  className={`inline-flex items-center justify-center gap-1 py-2.5 px-1 text-xs font-medium rounded-t-xl border-x border-t transition-colors whitespace-nowrap cursor-pointer min-w-0 ${
                    active
                      ? 'bg-[#FFFFFF] text-[#121210] border-[#E4E2DC] -mb-px pb-[11px]'
                      : 'bg-transparent text-[#57544F] border-transparent hover:text-[#121210]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{step.label}</span>
                </button>
              );
            })}
          </div>
        }
      >
        <div
          ref={inspectorScrollRef}
          className={`flex-1 overflow-y-auto px-5 pb-6 ${
            resolvedStep === 'traits' ? 'pt-0' : 'pt-5'
          }`}
        >
          {resolvedStep === 'seed' && (
            <SeedAndFramePanel
              core={activeStudioState.core}
              recommendedSeeds={entry.recommendedSeeds}
              onChangeCore={handleChangeCore}
              onResetAll={handleResetAll}
            />
          )}

          {resolvedStep === 'traits' && (
            <TraitInspector
              styleId={entry.id}
              seed={activeStudioState.core.seed}
              scrollRootRef={inspectorScrollRef}
              variants={parsedSchema.variants}
              probabilities={parsedSchema.probabilities}
              integers={parsedSchema.integers}
              booleans={parsedSchema.booleans}
              traits={activeStudioState.traits}
              resolvedExtra={rendered.extra}
              sectionTitle={inspectorConfig.traitsSectionTitle}
              hideViewportControls={hasRigCapability}
              onOpenArchitecture={() => navigate({ page: 'architecture' })}
              emptyTitle={inspectorConfig.traitsEmptyTitle}
              emptyDescription={inspectorConfig.traitsEmptyDescription}
              onChangeTrait={handleChangeTrait}
            />
          )}

          {resolvedStep === 'colors' && (
            <ColorPalettePicker
              backgroundColor={activeStudioState.core.backgroundColor}
              backgroundType={activeStudioState.core.backgroundType}
              backgroundRotation={activeStudioState.core.backgroundRotation}
              styleColors={parsedSchema.colors}
              traits={activeStudioState.traits}
              resolvedExtra={rendered.extra}
              onChangeBackground={(colors) => handleChangeCore({ backgroundColor: colors })}
              onChangeBackgroundType={(type, rotation) =>
                handleChangeCore({ backgroundType: type, backgroundRotation: rotation })
              }
              onChangeTrait={handleChangeTrait}
            />
          )}

          {resolvedStep === 'export' && (
            <ExportAndCodePanel
              state={activeStudioState}
              svg={rendered.svg}
              onSaveToArchive={(title) => saveWork(title, activeStudioState)}
            />
          )}
        </div>
      </ResizableSidePanel>
    </div>
  );
}
