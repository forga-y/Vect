import { ChevronDown, HelpCircle, Layers, Maximize2 } from 'lucide-react';
import { useEffect, useMemo, useState, type RefObject } from 'react';
import { Tooltip } from '../../components/Tooltip';
import { useSectionScrollSpy } from '../../hooks/useSectionScrollSpy';
import { getOptionVisualPreview } from '../../lib/styleEngine';
import type {
  BooleanTraitDescriptor,
  DynamicStyleOptions,
  IntegerTraitDescriptor,
  ProbabilityTraitDescriptor,
  SvgStyleId,
  VariantTraitDescriptor,
} from '../../types/avatar';
import {
  getHiddenTraits,
  getOptionConstraint,
  getSchemaOptionLabel,
  parseRigBinding,
  RIG_VIEWPORT_CONTROL_KEYS,
} from '../../utils/inspectorConfig';
import { RigBindingCard } from './RigBindingCard';
import { VisualOptionGrid } from './VisualOptionGrid';

interface TraitInspectorProps {
  styleId?: SvgStyleId;
  seed?: string;
  scrollRootRef?: RefObject<HTMLDivElement | null>;
  variants: VariantTraitDescriptor[];
  probabilities: ProbabilityTraitDescriptor[];
  integers?: IntegerTraitDescriptor[];
  booleans?: BooleanTraitDescriptor[];
  traits: DynamicStyleOptions;
  resolvedExtra: Record<string, unknown>;
  sectionTitle?: string;
  hideViewportControls?: boolean;
  onOpenArchitecture?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  onChangeTrait: (key: string, value: unknown) => void;
}

const SHORT_JUMP_LABELS: Record<string, string> = {
  outfitSet: '服饰',
  pose: '姿态',
  colorway: '色盘',
  headwear: '头饰',
  shoes: '鞋履',
  prop: '道具',
  hair: '发型',
  face: '脸型',
  eyes: '眼部',
  brows: '眉形',
  nose: '鼻部',
  mouth: '唇部',
  cheek: '腮红',
  earStyle: '耳型',
  clothing: '穿搭',
  handGesture: '手势',
  bodyType: '身形',
  accessories: '配饰',
  glasses: '眼镜',
  earrings: '耳饰',
  palette: '色板',
  paletteTheme: '色板',
  terrainTheme: '地貌',
  colorMood: '光影',
  motif: '母题',
  symbol: '符号',
  composition: '构图',
  density: '密度',
  gridSize: '网格',
  mode: '印法',
  symmetry: '对称',
  emblem: '纹章',
  controls: '微调',
  probabilities: '概率',
  rig: '骨骼',
};

function getJumpLabel(id: string, fullLabel: string): string {
  if (SHORT_JUMP_LABELS[id]) return SHORT_JUMP_LABELS[id];
  return fullLabel.length > 4 ? fullLabel.slice(0, 4) : fullLabel;
}

function MiniActivePreview({
  styleId,
  seed,
  traitKey,
  optionValue,
  activeTraits,
  resolvedExtra,
}: {
  styleId?: SvgStyleId;
  seed: string;
  traitKey: string;
  optionValue?: string;
  activeTraits: Record<string, unknown>;
  resolvedExtra: Record<string, unknown>;
}) {
  const preview = useMemo(() => {
    if (!styleId || !optionValue) return null;
    return getOptionVisualPreview({
      styleId,
      seed,
      resolvedExtra,
      traitKey,
      optionValue,
      activeTraits,
    });
  }, [styleId, seed, resolvedExtra, traitKey, optionValue, activeTraits]);

  if (!preview) return null;

  if (preview.kind === 'swatch') {
    return (
      <span
        aria-hidden="true"
        className="w-6 h-4 rounded border border-[#E4E2DC] overflow-hidden flex shrink-0"
      >
        {preview.colors.slice(0, 4).map((hex, idx) => (
          <span
            key={`${hex}-${idx}`}
            className="flex-1 h-full"
            style={{
              backgroundColor:
                hex === 'transparent' ? 'transparent' : hex.startsWith('#') ? hex : `#${hex}`,
            }}
          />
        ))}
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="w-6 h-6 rounded-md border border-[#E4E2DC] bg-[#F8F7F4] overflow-hidden flex items-center justify-center shrink-0"
    >
      <img
        src={preview.dataUri}
        alt=""
        referrerPolicy="no-referrer"
        className="w-full h-full object-contain"
      />
    </span>
  );
}

export function TraitInspector({
  styleId,
  seed = 'VectorKit',
  scrollRootRef,
  variants,
  probabilities,
  integers = [],
  booleans = [],
  traits,
  resolvedExtra,
  hideViewportControls = false,
  onOpenArchitecture,
  emptyTitle = '纯粹算法生成风格',
  emptyDescription = '该风格完全由确定性哈希与几何参数驱动，请在“构图”或“色彩”标签中探索变化。',
  onChangeTrait,
}: TraitInspectorProps) {
  const hiddenTraits = getHiddenTraits(resolvedExtra);
  const shouldHideKey = (key: string) =>
    hiddenTraits.has(key) || (hideViewportControls && RIG_VIEWPORT_CONTROL_KEYS.has(key));

  const visibleProbabilities = probabilities.filter((p) => !shouldHideKey(p.key));
  const visibleIntegers = integers.filter((i) => !shouldHideKey(i.key));
  const visibleBooleans = booleans.filter((b) => !shouldHideKey(b.key));
  const rigBinding = parseRigBinding(resolvedExtra);

  const projectedVariants = variants
    .filter((trait) => !shouldHideKey(trait.key))
    .map((trait) => {
      const visibleOptions = trait.options.filter((opt) => {
        const constraint = getOptionConstraint(resolvedExtra, trait.key, opt);
        return constraint?.allowed !== false;
      });
      return {
        trait,
        visibleOptions,
        hiddenOptionCount: trait.options.length - visibleOptions.length,
      };
    })
    .filter(
      ({ visibleOptions }) =>
        visibleOptions.length > 1 ||
        (visibleOptions.length === 1 && visibleOptions[0] !== 'none')
    );

  const hasControls = visibleIntegers.length > 0 || visibleBooleans.length > 0;
  const hasProbabilities = visibleProbabilities.length > 0;

  const sections = useMemo(() => {
    const list: Array<{ id: string; label: string; jumpLabel: string }> = projectedVariants.map(
      ({ trait }) => ({
        id: trait.key,
        label: trait.label,
        jumpLabel: getJumpLabel(trait.key, trait.label),
      })
    );
    if (hasControls) {
      list.push({ id: 'controls', label: '质感与数值微调', jumpLabel: '微调' });
    }
    if (hasProbabilities) {
      list.push({ id: 'probabilities', label: '部件出现概率', jumpLabel: '概率' });
    }
    if (rigBinding) {
      list.push({ id: 'rig', label: '骨骼与挂点', jumpLabel: '骨骼' });
    }
    return list;
  }, [projectedVariants, hasControls, hasProbabilities, rigBinding]);

  const sectionIds = useMemo(() => sections.map((s) => s.id), [sections]);
  const showStickyDock = sections.length >= 2;
  const headerTopPx = showStickyDock ? 44 : 0;

  const [focusMode, setFocusMode] = useState(false);
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});

  // 当切换风格时智能初始化默认展开分组：
  // 选项组 <= 6 时全展；深层人像 (>6 组) 默认展开前 3 组视觉大项，其余保持紧凑摘要可一点即开。
  const styleSignature = `${styleId ?? ''}:${sectionIds.join(',')}`;
  useEffect(() => {
    const next: Record<string, boolean> = {};
    if (projectedVariants.length === 0) {
      for (const id of sectionIds) next[id] = true;
    } else if (projectedVariants.length <= 6) {
      for (const v of projectedVariants) next[v.trait.key] = true;
      if (rigBinding) next.rig = true;
    } else {
      projectedVariants.forEach((v, idx) => {
        next[v.trait.key] = idx < 3;
      });
    }
    setOpenMap(next);
  }, [styleSignature]); // eslint-disable-line react-hooks/exhaustive-deps

  const { activeSectionId, scrollToSection } = useSectionScrollSpy({
    sectionIds,
    scrollRootRef,
    topOffset: headerTopPx,
    resetKey: styleId ?? '',
  });

  if (sections.length === 0) {
    return (
      <div className="mt-5 py-10 px-6 bg-[#F1EFE9] rounded-xl border border-[#E4E2DC] text-center space-y-2">
        <p className="font-editorial text-lg text-[#121210]">{emptyTitle}</p>
        <p className="text-sm text-[#57544F] max-w-md mx-auto leading-relaxed">
          {emptyDescription}
        </p>
      </div>
    );
  }

  const handleToggleSection = (id: string) => {
    setOpenMap((prev) => {
      const willOpen = !prev[id];
      if (focusMode) {
        return willOpen ? { [id]: true } : {};
      }
      return { ...prev, [id]: willOpen };
    });
  };

  const handleJumpTo = (id: string) => {
    setOpenMap((prev) => (focusMode ? { [id]: true } : { ...prev, [id]: true }));
    scrollToSection(id);
  };

  const handleToggleMode = () => {
    setFocusMode((prev) => {
      const nextFocus = !prev;
      if (nextFocus) {
        const current = activeSectionId || sectionIds[0];
        setOpenMap(current ? { [current]: true } : {});
      } else {
        const next: Record<string, boolean> = {};
        for (const id of sectionIds) next[id] = true;
        setOpenMap(next);
      }
      return nextFocus;
    });
  };

  const stickyTopClass = showStickyDock ? 'top-[44px]' : 'top-0';

  return (
    <div className="@container pb-8">
      {/* 顶部粘滞吸顶速跳坞（Sticky Quick-Jump Dock） */}
      {showStickyDock && (
        <div className="sticky top-0 z-20 -mx-5 px-5 h-[44px] bg-[#FFFFFF]/92 backdrop-blur-md border-b border-[#E4E2DC] flex items-center gap-2">
          <nav
            aria-label="参数分区速跳"
            className="flex-1 min-w-0 flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {sections.map((sec) => {
              const isActive = activeSectionId === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleJumpTo(sec.id)}
                  className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#121210] text-white'
                      : 'text-[#57544F] hover:text-[#121210] hover:bg-[#F1EFE9]'
                  }`}
                >
                  {sec.jumpLabel}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleToggleMode}
            title={focusMode ? '切换为全览展开模式' : '切换为单组专注手风琴模式'}
            className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              focusMode
                ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#1D4ED8]/30'
                : 'bg-[#F8F7F4] text-[#57544F] border-[#E4E2DC] hover:text-[#121210]'
            }`}
          >
            {focusMode ? (
              <>
                <Maximize2 className="w-3 h-3" aria-hidden="true" />
                <span>专注</span>
              </>
            ) : (
              <>
                <Layers className="w-3 h-3" aria-hidden="true" />
                <span>全览</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* 视觉化选件分组（每组标题随滚动粘滞吸顶） */}
      {projectedVariants.map(({ trait, visibleOptions, hiddenOptionCount }) => {
        const isOpen = Boolean(openMap[trait.key]);
        const selectedArray = Array.isArray(traits[trait.key])
          ? (traits[trait.key] as string[])
          : undefined;
        const activeSingle =
          selectedArray && selectedArray.length === 1 ? selectedArray[0] : 'auto';
        const resolvedName =
          typeof resolvedExtra[trait.key] === 'string'
            ? (resolvedExtra[trait.key] as string)
            : undefined;
        const resolvedLabel = resolvedName
          ? (getSchemaOptionLabel(trait.key, resolvedName) ?? resolvedName)
          : undefined;

        const autoSwitchHints = visibleOptions
          .map((opt) => {
            const c = getOptionConstraint(resolvedExtra, trait.key, opt);
            if (!c?.allowed || !c.reason) return null;
            const label = getSchemaOptionLabel(trait.key, opt) ?? opt;
            return `${label}：${c.reason}`;
          })
          .filter((msg): msg is string => Boolean(msg));

        return (
          <section
            key={trait.key}
            data-section-id={trait.key}
            className="relative border-b border-[#E4E2DC]/80 last:border-b-0"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => handleToggleSection(trait.key)}
              className={`sticky ${stickyTopClass} z-10 -mx-5 w-[calc(100%+2.5rem)] px-5 py-2.5 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#E4E2DC]/60 flex items-center justify-between gap-3 text-left transition-colors hover:bg-[#FAF9F6] cursor-pointer`}
            >
              <div className="min-w-0 flex items-baseline gap-2">
                <span className="text-xs font-medium text-[#121210] whitespace-nowrap">
                  {trait.label}
                </span>
                {resolvedLabel && (
                  <span className="text-[11px] text-[#57544F] truncate">
                    {activeSingle === 'auto' ? `随机 · ${resolvedLabel}` : resolvedLabel}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <MiniActivePreview
                  styleId={styleId}
                  seed={seed}
                  traitKey={trait.key}
                  optionValue={resolvedName ?? visibleOptions[0]}
                  activeTraits={traits}
                  resolvedExtra={resolvedExtra}
                />
                <ChevronDown
                  className={`w-4 h-4 text-[#8A867E] transition-transform duration-150 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </div>
            </button>

            {isOpen && (
              <div className="pt-3 pb-5 space-y-2.5">
                <VisualOptionGrid
                  styleId={styleId}
                  seed={seed}
                  traitKey={trait.key}
                  visibleOptions={visibleOptions}
                  activeSingle={activeSingle}
                  activeTraits={traits}
                  resolvedExtra={resolvedExtra}
                  onSelect={(val) => onChangeTrait(trait.key, val)}
                />

                {(autoSwitchHints.length > 0 || hiddenOptionCount > 0) && (
                  <p className="text-[11px] text-[#78746C] leading-relaxed">
                    {autoSwitchHints.length > 0
                      ? `规则联动：${autoSwitchHints[0]}`
                      : `已依据当前约束隐藏 ${hiddenOptionCount} 项冲突选项`}
                  </p>
                )}
              </div>
            )}
          </section>
        );
      })}

      {/* 质感与数值微调 */}
      {hasControls && (
        <section
          data-section-id="controls"
          className="relative border-b border-[#E4E2DC]/80 last:border-b-0"
        >
          <button
            type="button"
            aria-expanded={Boolean(openMap.controls)}
            onClick={() => handleToggleSection('controls')}
            className={`sticky ${stickyTopClass} z-10 -mx-5 w-[calc(100%+2.5rem)] px-5 py-2.5 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#E4E2DC]/60 flex items-center justify-between gap-3 text-left transition-colors hover:bg-[#FAF9F6] cursor-pointer`}
          >
            <div className="min-w-0 flex items-baseline gap-2">
              <span className="text-xs font-medium text-[#121210] whitespace-nowrap">
                质感与数值微调
              </span>
              <span className="text-[11px] text-[#57544F] truncate tabular-nums">
                {visibleIntegers.length + visibleBooleans.length} 项控制
              </span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[#8A867E] transition-transform duration-150 shrink-0 ${
                openMap.controls ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {openMap.controls && (
            <div className="pt-3 pb-5 grid grid-cols-1 @[420px]:grid-cols-2 gap-3">
              {visibleIntegers.map((item) => {
                const isCustom = typeof traits[item.key] === 'number';
                const value = isCustom ? (traits[item.key] as number) : item.defaultValue;
                const unit = /tilt|lean|spread|angle/i.test(item.key) ? '°' : '';

                return (
                  <div
                    key={item.key}
                    className="p-3 bg-[#F8F7F4] rounded-xl border border-[#E4E2DC] space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-medium text-[#121210]">{item.label}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono tabular-nums text-[#1D4ED8]">
                          {isCustom
                            ? `${value}${unit}`
                            : `随种子 (${resolvedExtra[item.key] ?? value}${unit})`}
                        </span>
                        {isCustom && (
                          <button
                            type="button"
                            onClick={() => onChangeTrait(item.key, undefined)}
                            className="text-[11px] text-[#57544F] hover:text-[#121210] underline cursor-pointer"
                          >
                            自动
                          </button>
                        )}
                      </div>
                    </div>
                    <input
                      type="range"
                      min={item.min}
                      max={item.max}
                      value={value}
                      onChange={(e) => onChangeTrait(item.key, Number(e.target.value))}
                      className="w-full accent-[#1D4ED8] cursor-pointer"
                    />
                  </div>
                );
              })}

              {visibleBooleans.map((item) => {
                const activeValue =
                  typeof traits[item.key] === 'boolean'
                    ? (traits[item.key] as boolean)
                    : item.defaultValue;

                return (
                  <div
                    key={item.key}
                    className="p-3 bg-[#F8F7F4] rounded-xl border border-[#E4E2DC] flex items-center justify-between gap-3"
                  >
                    <span className="text-xs font-medium text-[#121210] truncate">
                      {item.label}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onChangeTrait(item.key, true)}
                        className={`px-2.5 py-1 text-xs rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                          activeValue
                            ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                            : 'bg-[#FFFFFF] text-[#57544F] border-[#E4E2DC]'
                        }`}
                      >
                        开启
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeTrait(item.key, false)}
                        className={`px-2.5 py-1 text-xs rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                          !activeValue
                            ? 'bg-[#121210] text-white border-[#121210]'
                            : 'bg-[#FFFFFF] text-[#57544F] border-[#E4E2DC]'
                        }`}
                      >
                        关闭
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 部件出现概率控制 */}
      {hasProbabilities && (
        <section
          data-section-id="probabilities"
          className="relative border-b border-[#E4E2DC]/80 last:border-b-0"
        >
          <button
            type="button"
            aria-expanded={Boolean(openMap.probabilities)}
            onClick={() => handleToggleSection('probabilities')}
            className={`sticky ${stickyTopClass} z-10 -mx-5 w-[calc(100%+2.5rem)] px-5 py-2.5 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#E4E2DC]/60 flex items-center justify-between gap-3 text-left transition-colors hover:bg-[#FAF9F6] cursor-pointer`}
          >
            <div className="min-w-0 flex items-center gap-1.5">
              <span className="text-xs font-medium text-[#121210] whitespace-nowrap">
                部件出现概率
              </span>
              <Tooltip content="通过概率参数 (0% - 100%) 控制特定部件是否在随机种子下出现。">
                <HelpCircle className="w-3.5 h-3.5 text-[#8A867E] cursor-help" />
              </Tooltip>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[#8A867E] transition-transform duration-150 shrink-0 ${
                openMap.probabilities ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {openMap.probabilities && (
            <div className="pt-3 pb-5 grid grid-cols-1 @[420px]:grid-cols-2 gap-3">
              {visibleProbabilities.map((prob) => {
                const value =
                  typeof traits[prob.key] === 'number'
                    ? (traits[prob.key] as number)
                    : prob.defaultValue;

                return (
                  <label
                    key={prob.key}
                    className="block p-3 bg-[#F8F7F4] rounded-xl border border-[#E4E2DC] space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#121210]">{prob.label}</span>
                      <span className="font-mono tabular-nums text-[#1D4ED8]">{value}%</span>
                    </div>
                    <input
                      type="range"
                      min={prob.min}
                      max={prob.max}
                      value={value}
                      onChange={(e) => onChangeTrait(prob.key, Number(e.target.value))}
                      className="w-full accent-[#1D4ED8] cursor-pointer"
                    />
                  </label>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 骨骼与挂点绑定 */}
      {rigBinding && (
        <section
          data-section-id="rig"
          className="relative border-b border-[#E4E2DC]/80 last:border-b-0"
        >
          <button
            type="button"
            aria-expanded={Boolean(openMap.rig)}
            onClick={() => handleToggleSection('rig')}
            className={`sticky ${stickyTopClass} z-10 -mx-5 w-[calc(100%+2.5rem)] px-5 py-2.5 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#E4E2DC]/60 flex items-center justify-between gap-3 text-left transition-colors hover:bg-[#FAF9F6] cursor-pointer`}
          >
            <div className="min-w-0 flex items-baseline gap-2">
              <span className="text-xs font-medium text-[#121210] whitespace-nowrap">
                骨骼与挂点绑定
              </span>
              <span className="text-[11px] text-[#57544F] truncate">
                {rigBinding.poseLabel}
              </span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[#8A867E] transition-transform duration-150 shrink-0 ${
                openMap.rig ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {openMap.rig && (
            <div className="pt-3 pb-4">
              <RigBindingCard
                rigBinding={rigBinding}
                onOpenArchitecture={onOpenArchitecture}
                embedded
              />
            </div>
          )}
        </section>
      )}
    </div>
  );
}
