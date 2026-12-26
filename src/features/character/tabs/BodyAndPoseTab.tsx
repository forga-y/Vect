import { Lock, Unlock } from 'lucide-react';
import type { BodyBuildId, PoseId } from '@vectorkit/character-kit';
import {
  ALL_BODY_BUILDS,
  STANDARD_CHARACTER_POSES,
  STANDARD_HAND_GESTURES,
} from '@vectorkit/style-characters';
import type { AvatarCoreOptions } from '../../../types/avatar';
import { parseRigBinding } from '../../../utils/inspectorConfig';
import { RigBindingCard } from '../../studio/RigBindingCard';
import {
  BODY_BUILD_LABELS,
  HAND_GESTURE_LABELS,
  POSE_LABELS,
} from '../characterLabels';
import { TraitChoiceGrid } from '../TraitChoiceGrid';

interface BodyAndPoseTabProps {
  core: AvatarCoreOptions;
  traits: Record<string, unknown>;
  resolvedExtra: Record<string, unknown>;
  lockedTraits: string[];
  activeBodyType: BodyBuildId;
  activePose: PoseId;
  bodyScale: number;
  spineLean: number;
  headTilt: number;
  armSpread: number;
  onChangeCore: (patch: Partial<AvatarCoreOptions>) => void;
  onChangeTrait: (key: string, val: unknown) => void;
  onToggleLock: (key: string, fallbackValue?: unknown) => void;
}

/**
 * 面板页签三：体态宽窄比例、标准自然姿态、手部语义与骨骼微调
 * 统一作用于当前角色，不再按半身/全身拆出开关门禁
 */
export function BodyAndPoseTab({
  core,
  traits,
  resolvedExtra,
  lockedTraits,
  activeBodyType,
  activePose,
  bodyScale,
  spineLean,
  headTilt,
  armSpread,
  onChangeCore,
  onChangeTrait,
  onToggleLock,
}: BodyAndPoseTabProps) {
  const rigBinding = parseRigBinding(resolvedExtra);

  return (
    <div className="space-y-5">
      {/* 体态身形比例 */}
      <div className="space-y-3 pb-4 border-b border-[#E4E2DC]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-[#121210]">
              体态身形比例 ({ALL_BODY_BUILDS.length}种宽窄骨架)
            </span>
            <span className="text-xs text-[#8A867E]">
              {BODY_BUILD_LABELS[activeBodyType]?.label}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {Array.isArray(traits.bodyType) && (
              <button
                type="button"
                onClick={() => onChangeTrait('bodyType', undefined)}
                className="text-[11px] text-[#57544F] hover:text-[#121210] underline underline-offset-2 cursor-pointer"
              >
                随种子
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleLock('bodyType', [activeBodyType])}
              className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                lockedTraits.includes('bodyType')
                  ? 'bg-[#EFF4FF] text-[#1D4ED8] border-[#1D4ED8]/40 font-medium'
                  : 'bg-[#F8F7F4] text-[#57544F] border-[#E4E2DC] hover:text-[#121210]'
              }`}
            >
              {lockedTraits.includes('bodyType') ? (
                <Lock className="w-3 h-3" aria-hidden="true" />
              ) : (
                <Unlock className="w-3 h-3" aria-hidden="true" />
              )}
              <span>{lockedTraits.includes('bodyType') ? '已锁定' : '锁定'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {ALL_BODY_BUILDS.map((buildKey) => {
            const isManual =
              Array.isArray(traits.bodyType) && traits.bodyType[0] === buildKey;
            const isSeedPicked =
              !Array.isArray(traits.bodyType) && resolvedExtra.bodyType === buildKey;
            return (
              <button
                key={buildKey}
                type="button"
                onClick={() => onChangeTrait('bodyType', isManual ? undefined : [buildKey])}
                title={BODY_BUILD_LABELS[buildKey].desc}
                className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  isManual
                    ? 'bg-[#EFF4FF] border-[#1D4ED8]'
                    : isSeedPicked
                    ? 'bg-[#F1EFE9] border-[#121210]/45'
                    : 'bg-[#FFFFFF] border-[#E4E2DC] hover:border-[#121210]'
                }`}
              >
                <p className="text-xs font-medium text-[#121210] truncate">
                  {BODY_BUILD_LABELS[buildKey].label}
                </p>
                <p className="text-[10px] text-[#57544F] mt-0.5 line-clamp-1">
                  {BODY_BUILD_LABELS[buildKey].desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 套标准自然姿态 */}
      <div className="space-y-3 pb-4 border-b border-[#E4E2DC]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-[#121210]">
              标准角色姿态 ({STANDARD_CHARACTER_POSES.length}组)
            </span>
            <span className="text-xs text-[#8A867E]">
              {POSE_LABELS[activePose]?.label}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {Array.isArray(traits.pose) && (
              <button
                type="button"
                onClick={() => onChangeTrait('pose', undefined)}
                className="text-[11px] text-[#57544F] hover:text-[#121210] underline underline-offset-2 cursor-pointer"
              >
                随种子
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleLock('pose', [activePose])}
              className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                lockedTraits.includes('pose')
                  ? 'bg-[#EFF4FF] text-[#1D4ED8] border-[#1D4ED8]/40 font-medium'
                  : 'bg-[#F8F7F4] text-[#57544F] border-[#E4E2DC] hover:text-[#121210]'
              }`}
            >
              {lockedTraits.includes('pose') ? (
                <Lock className="w-3 h-3" aria-hidden="true" />
              ) : (
                <Unlock className="w-3 h-3" aria-hidden="true" />
              )}
              <span>{lockedTraits.includes('pose') ? '已锁定' : '锁定'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {STANDARD_CHARACTER_POSES.map((poseKey) => {
            const isManual =
              Array.isArray(traits.pose) && traits.pose[0] === poseKey;
            const isSeedPicked =
              !Array.isArray(traits.pose) && resolvedExtra.pose === poseKey;
            return (
              <button
                key={poseKey}
                type="button"
                onClick={() => onChangeTrait('pose', isManual ? undefined : [poseKey])}
                className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  isManual
                    ? 'bg-[#EFF4FF] border-[#1D4ED8]'
                    : isSeedPicked
                    ? 'bg-[#F1EFE9] border-[#121210]/45'
                    : 'bg-[#FFFFFF] border-[#E4E2DC] hover:border-[#121210]'
                }`}
              >
                <p className="text-xs font-medium text-[#121210]">
                  {POSE_LABELS[poseKey]?.label ?? poseKey}
                </p>
                <p className="text-[11px] text-[#57544F] mt-0.5 line-clamp-1">
                  {POSE_LABELS[poseKey]?.desc ?? ''}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <TraitChoiceGrid
        label="手部自然状态"
        traitKey="handGesture"
        options={STANDARD_HAND_GESTURES}
        labelMap={HAND_GESTURE_LABELS}
        traits={traits}
        resolvedExtra={resolvedExtra}
        isLocked={lockedTraits.includes('handGesture')}
        onChangeTrait={onChangeTrait}
        onToggleLock={onToggleLock}
      />

      {/* 参数化骨骼微调 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pb-4 border-b border-[#E4E2DC]">
        <div className="p-3.5 bg-[#F8F7F4] rounded-xl border border-[#E4E2DC] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#121210]">身形宽窄</span>
            <span className="font-mono tabular-nums text-[#1D4ED8]">
              {bodyScale > 0 ? `+${bodyScale}%` : `${bodyScale}%`}
            </span>
          </div>
          <input
            type="range"
            min={-15}
            max={15}
            value={bodyScale}
            onChange={(e) => onChangeTrait('bodyScale', Number(e.target.value))}
            className="w-full accent-[#1D4ED8] cursor-pointer"
          />
        </div>

        <div className="p-3.5 bg-[#F8F7F4] rounded-xl border border-[#E4E2DC] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#121210]">脊柱倾角</span>
            <span className="font-mono tabular-nums text-[#1D4ED8]">{spineLean}°</span>
          </div>
          <input
            type="range"
            min={-12}
            max={12}
            value={spineLean}
            onChange={(e) => onChangeTrait('spineLean', Number(e.target.value))}
            className="w-full accent-[#1D4ED8] cursor-pointer"
          />
        </div>

        <div className="p-3.5 bg-[#F8F7F4] rounded-xl border border-[#E4E2DC] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#121210]">头部倾角</span>
            <span className="font-mono tabular-nums text-[#1D4ED8]">{headTilt}°</span>
          </div>
          <input
            type="range"
            min={-15}
            max={15}
            value={headTilt}
            onChange={(e) => onChangeTrait('headTilt', Number(e.target.value))}
            className="w-full accent-[#1D4ED8] cursor-pointer"
          />
        </div>

        <div className="p-3.5 bg-[#F8F7F4] rounded-xl border border-[#E4E2DC] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#121210]">臂展角度</span>
            <span className="font-mono tabular-nums text-[#1D4ED8]">{armSpread}°</span>
          </div>
          <input
            type="range"
            min={-15}
            max={25}
            value={armSpread}
            onChange={(e) => onChangeTrait('armSpread', Number(e.target.value))}
            className="w-full accent-[#1D4ED8] cursor-pointer"
          />
        </div>
      </div>

      {/* 画幅变换 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3.5 bg-[#F8F7F4] rounded-xl border border-[#E4E2DC] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#121210]">画面缩放</span>
            <span className="font-mono tabular-nums text-[#1D4ED8]">{core.scale}%</span>
          </div>
          <input
            type="range"
            min={70}
            max={130}
            value={core.scale}
            onChange={(e) => onChangeCore({ scale: Number(e.target.value) })}
            className="w-full accent-[#1D4ED8] cursor-pointer"
          />
        </div>

        <div className="p-3.5 bg-[#F8F7F4] rounded-xl border border-[#E4E2DC] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#121210]">画布圆角</span>
            <span className="font-mono tabular-nums text-[#1D4ED8]">{core.radius}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={50}
            value={core.radius}
            onChange={(e) => onChangeCore({ radius: Number(e.target.value) })}
            className="w-full accent-[#1D4ED8] cursor-pointer"
          />
        </div>

        <div className="p-3.5 bg-[#F8F7F4] rounded-xl border border-[#E4E2DC] flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-[#121210]">水平镜像</p>
            <p className="text-[11px] text-[#57544F]">人物左右朝向</p>
          </div>
          <button
            type="button"
            onClick={() => onChangeCore({ flip: !core.flip })}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer whitespace-nowrap ${
              core.flip
                ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                : 'bg-[#FFFFFF] text-[#121210] border-[#E4E2DC]'
            }`}
          >
            {core.flip ? '已镜像' : '默认'}
          </button>
        </div>
      </div>

      {rigBinding && <RigBindingCard rigBinding={rigBinding} />}
    </div>
  );
}
