import { Layers, Shirt, Sliders, Sparkles, User } from 'lucide-react';
import { useMemo, useState } from 'react';
import { createInitialCharacterState, useAppRouter } from '../app/RouterProvider';
import { renderPluginFromState } from '../lib/styleEngine';
import { CURATED_STYLE_MAP, POETIC_SEEDS } from '../data/stylesCatalog';
import { CharacterStagePanel } from '../features/character/CharacterStagePanel';
import { CharacterStudioHeader } from '../features/character/CharacterStudioHeader';
import {
  resolveCharacterConfigFromStyleId,
  resolveStyleIdFromCharacterConfig,
} from '../features/character/characterLabels';
import { CUSTOMIZABLE_TRAIT_KEYS } from '../features/character/characterPresets';
import { BodyAndPoseTab } from '../features/character/tabs/BodyAndPoseTab';
import { HairStyleTab } from '../features/character/tabs/HairStyleTab';
import { HeadFeaturesTab } from '../features/character/tabs/HeadFeaturesTab';
import { PropsAndExportTab } from '../features/character/tabs/PropsAndExportTab';
import { WardrobeTab } from '../features/character/tabs/WardrobeTab';
import { useLocalArchive } from '../hooks/useLocalArchive';
import type {
  BodyBuildId,
  CharacterFramingId,
  CharacterProfileId,
  PoseId,
  RenderMode,
} from '@vectorkit/character-kit';
import { CHARACTER_PROFILES } from '@vectorkit/style-characters';
import type { AvatarCoreOptions, CharacterStyleId } from '../types/avatar';
import { buildModularCodeSnippet } from '../utils/codeSnippets';

type CharacterTab = 'head' | 'hair' | 'body' | 'wardrobe' | 'props';

const CHARACTER_TABS: { id: CharacterTab; label: string; icon: typeof User }[] = [
  { id: 'head', label: '面部五官', icon: User },
  { id: 'hair', label: '发型发色', icon: Sparkles },
  { id: 'body', label: '体态姿态', icon: Layers },
  { id: 'wardrobe', label: '服饰鞋履', icon: Shirt },
  { id: 'props', label: '配饰导出', icon: Sliders },
];

/**
 * 角色生成器主协调页面（Coordinator）
 * 架构职责边界：
 * - 风格优先：顶层按四大一级分类浏览、切换八套商业级角色风格；
 * - 画幅与表现形式正交：通过 `traits.framing`（画布滚轮推拉：半身/全身）与 `traits.renderMode`（彩稿/白模/墨线稿）实时切换；
 * - 保持角色完整特征连续一致，支持部位锁定、局部微调与本地保存。
 */
export function CharacterPage() {
  const {
    activeCharacterState,
    setActiveCharacterState,
    characterLockedTraits,
    toggleCharacterLock,
    setCharacterLock,
    clearCharacterLocks,
  } = useAppRouter();
  const { saveWork } = useLocalArchive();

  const [activeTab, setActiveTab] = useState<CharacterTab>('head');
  const [checkerboard, setCheckerboard] = useState(false);
  const [showCrossProfile, setShowCrossProfile] = useState(false);
  const [quickSaved, setQuickSaved] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const rawStyleId = activeCharacterState.styleId as CharacterStyleId;
  const config = resolveCharacterConfigFromStyleId(rawStyleId);
  const entry =
    CURATED_STYLE_MAP[config.canonicalStyleId] ?? CURATED_STYLE_MAP.characterModern;

  const framing: CharacterFramingId = Array.isArray(activeCharacterState.traits.framing)
    ? ((activeCharacterState.traits.framing[0] as CharacterFramingId) ?? config.defaultFraming)
    : config.defaultFraming;

  const activeMode: RenderMode = Array.isArray(activeCharacterState.traits.renderMode)
    ? ((activeCharacterState.traits.renderMode[0] as RenderMode) ?? config.defaultMode)
    : config.defaultMode;

  const profilePool =
    CHARACTER_PROFILES[config.profile] ?? Object.values(CHARACTER_PROFILES)[0];

  const rendered = useMemo(
    () => renderPluginFromState(activeCharacterState),
    [activeCharacterState]
  );
  const codeSnippet = useMemo(
    () => buildModularCodeSnippet(activeCharacterState, 'standalone'),
    [activeCharacterState]
  );

  const showGuides =
    typeof activeCharacterState.traits.showGuides === 'boolean'
      ? activeCharacterState.traits.showGuides
      : activeMode !== 'characterColor';
  const headTilt =
    typeof activeCharacterState.traits.headTilt === 'number'
      ? activeCharacterState.traits.headTilt
      : 0;
  const bodyScale =
    typeof activeCharacterState.traits.bodyScale === 'number'
      ? activeCharacterState.traits.bodyScale
      : 0;
  const spineLean =
    typeof activeCharacterState.traits.spineLean === 'number'
      ? activeCharacterState.traits.spineLean
      : 0;
  const armSpread =
    typeof activeCharacterState.traits.armSpread === 'number'
      ? activeCharacterState.traits.armSpread
      : 0;
  const accProb =
    typeof activeCharacterState.traits.accessoriesProbability === 'number'
      ? activeCharacterState.traits.accessoriesProbability
      : 65;

  const tweakedCount = Object.keys(activeCharacterState.traits).filter((k) =>
    CUSTOMIZABLE_TRAIT_KEYS.has(k)
  ).length;
  const lockedCount = characterLockedTraits.length;

  /** 切换角色主风格（现代都市 ↔ 东方新中式），保持当前画幅与表现形式正交不变 */
  const handleSelectStyle = (nextProfile: CharacterProfileId) => {
    const nextStyleId = resolveStyleIdFromCharacterConfig({ profile: nextProfile });

    setActiveCharacterState((prev) => {
      const nextTraits: Record<string, unknown> = {
        ...prev.traits,
        framing: [framing],
        renderMode: [activeMode],
      };

      if (nextProfile !== config.profile && !showCrossProfile) {
        const incompatibleKeys = [
          'hair',
          'clothing',
          'eyes',
          'brows',
          'nose',
          'mouth',
          'cheek',
          'face',
          'earStyle',
          'shoes',
          'accessories',
        ];
        for (const k of incompatibleKeys) {
          delete nextTraits[k];
          setCharacterLock(k, false);
        }
      }

      return {
        ...prev,
        styleId: nextStyleId,
        traits: nextTraits,
      };
    });
  };

  /** 画布滚轮或视口点击切换当前角色画幅（半身特写 ↔ 全身立绘），保持同一角色特征 100% 一致 */
  const handleChangeFraming = (nextFraming: CharacterFramingId) => {
    setActiveCharacterState((prev) => ({
      ...prev,
      styleId: config.canonicalStyleId,
      traits: {
        ...prev.traits,
        framing: [nextFraming],
        renderMode: [activeMode],
      },
    }));
  };

  /** 切换渲染表现形式（精绘彩稿 / 素白白模 / 矢量墨线稿） */
  const updateRenderMode = (nextMode: RenderMode) => {
    setActiveCharacterState((prev) => {
      const nextTraits: Record<string, unknown> = {
        ...prev.traits,
        framing: [framing],
        renderMode: [nextMode],
      };
      if (nextMode !== 'characterColor' && typeof prev.traits.showGuides !== 'boolean') {
        nextTraits.showGuides = true;
      }
      if (nextMode === 'characterColor' && prev.traits.showGuides === true) {
        nextTraits.showGuides = false;
      }
      return {
        ...prev,
        styleId: config.canonicalStyleId,
        traits: nextTraits,
      };
    });
  };

  const handleChangeCore = (patch: Partial<AvatarCoreOptions>) => {
    setActiveCharacterState((prev) => ({
      ...prev,
      core: { ...prev.core, ...patch },
    }));
  };

  const handleChangeTrait = (key: string, value: unknown) => {
    if (value === undefined) {
      setCharacterLock(key, false);
    }
    setActiveCharacterState((prev) => {
      const nextTraits = { ...prev.traits };
      if (value === undefined) {
        delete nextTraits[key];
        if (key === 'accessories') {
          delete nextTraits.accessoriesProbability;
        }
      } else {
        nextTraits[key] = value;
        if (key === 'accessories' && Array.isArray(value)) {
          nextTraits.accessoriesProbability = value[0] === 'none' ? 0 : 100;
        }
      }
      return { ...prev, traits: nextTraits };
    });
  };

  const handleToggleLock = (key: string, fallbackValue?: unknown) => {
    const currentlyLocked = characterLockedTraits.includes(key);
    if (currentlyLocked) {
      toggleCharacterLock(key);
      return;
    }
    if (activeCharacterState.traits[key] === undefined && fallbackValue !== undefined) {
      handleChangeTrait(key, fallbackValue);
    }
    setCharacterLock(key, true);
  };

  const handleChangeColorTrait = (key: string, hex: string | undefined) => {
    handleChangeTrait(key, hex ? [hex] : undefined);
  };

  const getSingleColor = (key: string): string | undefined => {
    const val = activeCharacterState.traits[key];
    return Array.isArray(val) && typeof val[0] === 'string' ? val[0] : undefined;
  };

  const getResolvedString = (key: string): string | undefined => {
    const val = rendered.extra[key];
    return typeof val === 'string' ? val : undefined;
  };

  const handleQuickDice = () => {
    const base = POETIC_SEEDS[Math.floor(Math.random() * POETIC_SEEDS.length)];
    const nextSeed = `${base}-${Math.floor(Math.random() * 900 + 100)}`;

    setActiveCharacterState((prev) => {
      const preservedTraits: Record<string, unknown> = {
        framing: [framing],
        renderMode: [activeMode],
      };
      if (typeof prev.traits.showGuides === 'boolean') {
        preservedTraits.showGuides = prev.traits.showGuides;
      }
      for (const lockedKey of characterLockedTraits) {
        if (prev.traits[lockedKey] !== undefined) {
          preservedTraits[lockedKey] = prev.traits[lockedKey];
          if (lockedKey === 'accessories' && Array.isArray(prev.traits.accessories)) {
            preservedTraits.accessoriesProbability =
              prev.traits.accessories[0] === 'none' ? 0 : 100;
          }
        }
      }
      return {
        ...prev,
        styleId: config.canonicalStyleId,
        core: { ...prev.core, seed: nextSeed },
        traits: preservedTraits,
      };
    });
  };

  const handleClearAllTweaks = () => {
    clearCharacterLocks();
    setActiveCharacterState((prev) => {
      const nextTraits: Record<string, unknown> = {
        framing: [framing],
        renderMode: [activeMode],
      };
      if (typeof prev.traits.showGuides === 'boolean') {
        nextTraits.showGuides = prev.traits.showGuides;
      }
      return { ...prev, traits: nextTraits };
    });
  };

  const handleReset = () => {
    clearCharacterLocks();
    const baseState = createInitialCharacterState(
      config.canonicalStyleId,
      entry.recommendedSeeds[0]
    );
    setActiveCharacterState({
      ...baseState,
      traits: {
        framing: [framing],
        renderMode: [activeMode],
      },
    });
  };

  const handleSave = () => {
    saveWork(`${entry.zhName} · ${activeCharacterState.core.seed}`, activeCharacterState);
    setQuickSaved(true);
    setTimeout(() => setQuickSaved(false), 1800);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(codeSnippet);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const activePose: PoseId = Array.isArray(activeCharacterState.traits.pose)
    ? ((activeCharacterState.traits.pose[0] as PoseId) ?? 'standingCalm')
    : ((rendered.extra.pose as PoseId) ?? 'standingCalm');

  const activeBodyType: BodyBuildId = Array.isArray(activeCharacterState.traits.bodyType)
    ? ((activeCharacterState.traits.bodyType[0] as BodyBuildId) ?? 'balanced')
    : ((rendered.extra.bodyType as BodyBuildId) ?? 'balanced');

  return (
    <div className="max-w-[1280px] mx-auto px-6 pt-10 space-y-8">
      <CharacterStudioHeader
        entry={entry}
        profile={config.profile}
        framing={framing}
        activeMode={activeMode}
        onSelectStyle={handleSelectStyle}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <CharacterStagePanel
          entry={entry}
          framing={framing}
          activeMode={activeMode}
          activeCharacterState={activeCharacterState}
          renderedSvg={rendered.svg}
          showGuides={showGuides}
          checkerboard={checkerboard}
          tweakedCount={tweakedCount}
          lockedCount={lockedCount}
          activePose={activePose}
          quickSaved={quickSaved}
          onChangeSeed={(seed) => handleChangeCore({ seed })}
          onQuickDice={handleQuickDice}
          onReset={handleReset}
          onClearAllTweaks={handleClearAllTweaks}
          onChangeFraming={handleChangeFraming}
          onSelectRenderMode={updateRenderMode}
          onToggleGuides={() => handleChangeTrait('showGuides', !showGuides)}
          onToggleCheckerboard={() => setCheckerboard((prev) => !prev)}
          onChangeCore={handleChangeCore}
          onChangeTrait={handleChangeTrait}
          onSave={handleSave}
        />

        {/* 右侧模块化角色参数面板 */}
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E4E2DC] rounded-2xl overflow-hidden">
          <div
            role="tablist"
            aria-label="角色部件参数分类"
            className="grid grid-cols-5 border-b border-[#E4E2DC] bg-[#F8F7F4] px-2 pt-2 gap-1"
          >
            {CHARACTER_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center justify-center gap-1.5 px-1.5 py-2.5 text-xs sm:text-[13px] font-medium rounded-t-xl border-x border-t transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#FFFFFF] text-[#121210] border-[#E4E2DC] -mb-px pb-[11px]'
                      : 'bg-transparent text-[#57544F] border-transparent hover:text-[#121210]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0 hidden sm:inline-block" aria-hidden="true" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-5 sm:p-6">
            {activeTab === 'head' && (
              <HeadFeaturesTab
                profilePool={profilePool}
                activeMode={activeMode}
                traits={activeCharacterState.traits}
                resolvedExtra={rendered.extra}
                lockedTraits={characterLockedTraits}
                getSingleColor={getSingleColor}
                getResolvedString={getResolvedString}
                onChangeTrait={handleChangeTrait}
                onChangeColorTrait={handleChangeColorTrait}
                onToggleLock={handleToggleLock}
              />
            )}

            {activeTab === 'hair' && (
              <HairStyleTab
                profilePool={profilePool}
                activeMode={activeMode}
                showCrossProfile={showCrossProfile}
                traits={activeCharacterState.traits}
                resolvedExtra={rendered.extra}
                lockedTraits={characterLockedTraits}
                getSingleColor={getSingleColor}
                getResolvedString={getResolvedString}
                onToggleCrossProfile={() => setShowCrossProfile((p) => !p)}
                onChangeTrait={handleChangeTrait}
                onChangeColorTrait={handleChangeColorTrait}
                onToggleLock={handleToggleLock}
              />
            )}

            {activeTab === 'body' && (
              <BodyAndPoseTab
                core={activeCharacterState.core}
                traits={activeCharacterState.traits}
                resolvedExtra={rendered.extra}
                lockedTraits={characterLockedTraits}
                activeBodyType={activeBodyType}
                activePose={activePose}
                bodyScale={bodyScale}
                spineLean={spineLean}
                headTilt={headTilt}
                armSpread={armSpread}
                onChangeCore={handleChangeCore}
                onChangeTrait={handleChangeTrait}
                onToggleLock={handleToggleLock}
              />
            )}

            {activeTab === 'wardrobe' && (
              <WardrobeTab
                profilePool={profilePool}
                activeMode={activeMode}
                showCrossProfile={showCrossProfile}
                traits={activeCharacterState.traits}
                resolvedExtra={rendered.extra}
                lockedTraits={characterLockedTraits}
                getSingleColor={getSingleColor}
                getResolvedString={getResolvedString}
                onToggleCrossProfile={() => setShowCrossProfile((p) => !p)}
                onChangeTrait={handleChangeTrait}
                onChangeColorTrait={handleChangeColorTrait}
                onToggleLock={handleToggleLock}
              />
            )}

            {activeTab === 'props' && (
              <PropsAndExportTab
                profilePool={profilePool}
                activeMode={activeMode}
                showCrossProfile={showCrossProfile}
                traits={activeCharacterState.traits}
                resolvedExtra={rendered.extra}
                lockedTraits={characterLockedTraits}
                accProb={accProb}
                codeSnippet={codeSnippet}
                copiedCode={copiedCode}
                getSingleColor={getSingleColor}
                getResolvedString={getResolvedString}
                onChangeTrait={handleChangeTrait}
                onChangeColorTrait={handleChangeColorTrait}
                onToggleLock={handleToggleLock}
                onCopyCode={handleCopyCode}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
