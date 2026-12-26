import { BookmarkPlus, Check, Dices, Download, Eye, ImageDown, Mouse, RotateCcw } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { AvatarCanvas } from '../../components/AvatarCanvas';
import { Tooltip } from '../../components/Tooltip';
import type { CharacterFramingId, PoseId, RenderMode } from '@vectorkit/character-kit';
import { STANDARD_CHARACTER_POSES } from '@vectorkit/style-characters';
import type { AvatarCoreOptions, AvatarRenderState, CuratedStyleEntry } from '../../types/avatar';
import { downloadPngFile, downloadSvgFile } from '../../utils/export';
import { POSE_LABELS } from './characterLabels';
import { RENDER_FINISH_OPTIONS, STAGE_BG_SWATCHES } from './characterPresets';

interface CharacterStagePanelProps {
  entry: CuratedStyleEntry;
  framing: CharacterFramingId;
  activeMode: RenderMode;
  activeCharacterState: AvatarRenderState;
  renderedSvg: string;
  showGuides: boolean;
  checkerboard: boolean;
  tweakedCount: number;
  lockedCount: number;
  activePose: PoseId;
  quickSaved: boolean;
  onChangeSeed: (seed: string) => void;
  onQuickDice: () => void;
  onReset: () => void;
  onClearAllTweaks: () => void;
  onChangeFraming: (framing: CharacterFramingId) => void;
  onSelectRenderMode: (mode: RenderMode) => void;
  onToggleGuides: () => void;
  onToggleCheckerboard: () => void;
  onChangeCore: (patch: Partial<AvatarCoreOptions>) => void;
  onChangeTrait: (key: string, value: unknown) => void;
  onSave: () => void;
}

/**
 * 左侧角色画布舞台面板
 * 核心交互设计：
 * - 鼠标滚轮直接作用于画布容器：向上推近为「半身特写」，向下拉远为「全身立绘」；
 * - 画布右上角保留一枚轻量化视口胶囊（点击亦可作为触控端备用切换），减少冗余按钮入口；
 * - 表现形式切换（精绘彩稿 / 素白白模 / 矢量墨线稿）与标准 4 组站姿快切直接作用于同一角色。
 */
export function CharacterStagePanel({
  entry,
  framing,
  activeMode,
  activeCharacterState,
  renderedSvg,
  showGuides,
  checkerboard,
  tweakedCount,
  lockedCount,
  activePose,
  quickSaved,
  onChangeSeed,
  onQuickDice,
  onReset,
  onClearAllTweaks,
  onChangeFraming,
  onSelectRenderMode,
  onToggleGuides,
  onToggleCheckerboard,
  onChangeCore,
  onChangeTrait,
  onSave,
}: CharacterStagePanelProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const framingRef = useRef(framing);
  const onChangeFramingRef = useRef(onChangeFraming);
  const lastWheelTimeRef = useRef(0);

  framingRef.current = framing;
  onChangeFramingRef.current = onChangeFraming;

  // 在画布视口内绑定非被动滚轮监听：防止滚动切镜时页面跟着上下跳动
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 4) return;
      e.preventDefault();

      const now = Date.now();
      if (now - lastWheelTimeRef.current < 160) return;
      lastWheelTimeRef.current = now;

      if (e.deltaY < 0 && framingRef.current !== 'portrait') {
        onChangeFramingRef.current('portrait');
      } else if (e.deltaY > 0 && framingRef.current !== 'figure') {
        onChangeFramingRef.current('figure');
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, []);

  return (
    <div className="lg:col-span-5 lg:sticky lg:top-24 bg-[#FFFFFF] border border-[#E4E2DC] rounded-2xl p-6 space-y-4">
      {/* Seed Input & Quick Actions */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={activeCharacterState.core.seed}
            onChange={(e) => onChangeSeed(e.target.value)}
            aria-label="角色种子词"
            placeholder="输入种子词..."
            className="flex-1 min-w-0 px-3 py-2 text-xs font-mono bg-[#F8F7F4] border border-[#E4E2DC] rounded-xl focus:outline-none focus:border-[#1D4ED8]"
          />
          <Tooltip content="生成新种子并刷新所有未锁定部位，仅保留已锁定的部位">
            <button
              type="button"
              onClick={onQuickDice}
              className="px-3 py-2 text-xs font-medium bg-[#F1EFE9] hover:bg-[#E4E2DC] text-[#121210] rounded-xl inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Dices className="w-3.5 h-3.5" aria-hidden="true" />
              <span>随机</span>
            </button>
          </Tooltip>
          <Tooltip content="重置为当前风格的默认状态">
            <button
              type="button"
              onClick={onReset}
              aria-label="重置角色设定"
              className="p-2 text-[#57544F] hover:text-[#121210] bg-[#FFFFFF] border border-[#E4E2DC] rounded-xl shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </Tooltip>
        </div>

        <div className="flex items-center justify-between gap-2 px-1 text-[11px] text-[#57544F]">
          {tweakedCount > 0 || lockedCount > 0 ? (
            <>
              <span className="truncate">
                {lockedCount > 0 ? (
                  <>
                    <strong className="text-[#1D4ED8] font-medium">锁定 {lockedCount} 项</strong>
                    {tweakedCount > lockedCount &&
                      ` · 微调 ${tweakedCount - lockedCount} 项（随机时刷新）`}
                  </>
                ) : (
                  `当前手动微调 ${tweakedCount} 项（点击「随机」会同步刷新）`
                )}
              </span>
              <button
                type="button"
                onClick={onClearAllTweaks}
                className="text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                全部随种子
              </button>
            </>
          ) : (
            <span>种子驱动全套特征 · 右侧可微调或锁定单部位</span>
          )}
        </div>
      </div>

      {/* 视口渲染表现形式切换栏（彩稿 / 白模 / 墨线稿） */}
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-xs font-medium text-[#57544F] whitespace-nowrap">表现形式</span>
        <div
          role="group"
          aria-label="渲染表现形式"
          className="grid grid-cols-3 gap-1 p-1 bg-[#F1EFE9] rounded-xl border border-[#E4E2DC] flex-1 max-w-[270px]"
        >
          {RENDER_FINISH_OPTIONS.map((option) => {
            const active = activeMode === option.id;
            return (
              <button
                key={option.id}
                type="button"
                title={option.desc}
                onClick={() => onSelectRenderMode(option.id)}
                className={`px-2 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-[#57544F] hover:text-[#121210]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 交互式滚轮相机画布：上滚推近半身特写，下滚拉远全身立绘 */}
      <div
        ref={viewportRef}
        title="鼠标滚轮向上推近半身特写，向下拉远查看全身立绘"
        className="relative aspect-square w-full max-w-[380px] mx-auto rounded-2xl overflow-hidden border border-[#E4E2DC] select-none group"
      >
        <AvatarCanvas
          state={activeCharacterState}
          alt={`${entry.zhName} 角色预览`}
          showCheckerboard={checkerboard}
          className="w-full h-full transition-transform duration-200 ease-out"
        />

        {/* 画布内轻量化视角提示（兼作触控端单击切换入口） */}
        <button
          type="button"
          onClick={() => onChangeFraming(framing === 'portrait' ? 'figure' : 'portrait')}
          className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-[#121210] bg-[#FFFFFF]/88 hover:bg-[#FFFFFF] backdrop-blur-xs border border-[#E4E2DC] rounded-lg shadow-2xs transition-colors cursor-pointer"
        >
          <Mouse className="w-3 h-3 text-[#1D4ED8]" aria-hidden="true" />
          <span>{framing === 'portrait' ? '半身特写 · 下滚看全身' : '全身立绘 · 上滚看半身'}</span>
        </button>
      </div>

      {/* Stage Visual Aids: Guides, Checkerboard, Quick Background */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleGuides}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              showGuides
                ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                : 'bg-[#F8F7F4] text-[#57544F] border-[#E4E2DC] hover:text-[#121210]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>骨骼参考线</span>
          </button>

          <button
            type="button"
            onClick={onToggleCheckerboard}
            className={`px-2.5 py-1.5 text-xs rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              checkerboard
                ? 'bg-[#121210] text-white border-[#121210]'
                : 'bg-[#F8F7F4] text-[#57544F] border-[#E4E2DC] hover:text-[#121210]'
            }`}
          >
            {checkerboard ? '透明网格' : '纯色底板'}
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {STAGE_BG_SWATCHES.map((bg) => {
            const isSelected =
              (activeCharacterState.core.backgroundColor[0] ?? 'transparent').toLowerCase() ===
              bg.toLowerCase();
            return (
              <button
                key={bg}
                type="button"
                onClick={() => onChangeCore({ backgroundColor: [bg] })}
                aria-label={`画布背景 #${bg}`}
                className={`w-5 h-5 rounded-full border cursor-pointer transition-transform ${
                  isSelected
                    ? 'ring-2 ring-offset-1 ring-[#1D4ED8] border-[#121210] scale-110'
                    : 'border-[#CFCCC2]'
                }`}
                style={
                  bg === 'transparent'
                    ? {
                        backgroundImage:
                          'linear-gradient(45deg, #d4d4d8 25%, transparent 25%), linear-gradient(-45deg, #d4d4d8 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #d4d4d8 75%), linear-gradient(-45deg, transparent 75%, #d4d4d8 75%)',
                        backgroundSize: '8px 8px',
                        backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0',
                      }
                    : { backgroundColor: `#${bg}` }
                }
              />
            );
          })}
        </div>
      </div>

      {/* 标准自然姿态快切（4 套标准站姿，半身与全身连续共享） */}
      <div className="pt-3 border-t border-[#E4E2DC] space-y-2">
        <div className="flex items-center justify-between text-xs text-[#57544F]">
          <span className="font-medium text-[#121210]">标准姿态快切</span>
          <span>{POSE_LABELS[activePose]?.label ?? '标准立姿'}</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {STANDARD_CHARACTER_POSES.map((poseKey) => {
            const isManual =
              Array.isArray(activeCharacterState.traits.pose) &&
              activeCharacterState.traits.pose[0] === poseKey;
            const isSeedPicked =
              !Array.isArray(activeCharacterState.traits.pose) && activePose === poseKey;
            return (
              <button
                key={poseKey}
                type="button"
                onClick={() => onChangeTrait('pose', isManual ? undefined : [poseKey])}
                className={`py-1.5 px-1 text-[11px] font-medium rounded-lg border transition-colors whitespace-nowrap truncate cursor-pointer ${
                  isManual
                    ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                    : isSeedPicked
                    ? 'bg-[#F1EFE9] text-[#121210] border-[#121210]/45'
                    : 'bg-[#F8F7F4] text-[#57544F] border-[#E4E2DC] hover:text-[#121210]'
                }`}
              >
                {POSE_LABELS[poseKey]?.label ?? poseKey}
              </button>
            );
          })}
        </div>
      </div>

      {/* Export & Archive Footer */}
      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E4E2DC]">
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-medium bg-[#FFFFFF] border border-[#E4E2DC] hover:border-[#1D4ED8] text-[#121210] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          {quickSaved ? (
            <Check className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
          ) : (
            <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>{quickSaved ? '已保存' : '保存'}</span>
        </button>

        <button
          type="button"
          onClick={() =>
            downloadSvgFile(renderedSvg, `${entry.id}-${framing}-${activeCharacterState.core.seed}.svg`)
          }
          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-medium bg-[#121210] hover:bg-[#1D4ED8] text-white rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>下载 SVG</span>
        </button>

        <button
          type="button"
          onClick={() =>
            downloadPngFile(
              renderedSvg,
              `${entry.id}-${framing}-${activeCharacterState.core.seed}.png`,
              512
            )
          }
          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-medium bg-[#F1EFE9] hover:bg-[#E4E2DC] text-[#121210] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <ImageDown className="w-3.5 h-3.5" aria-hidden="true" />
          <span>导出 PNG</span>
        </button>
      </div>
    </div>
  );
}
