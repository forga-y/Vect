import type { RenderMode } from '@vectorkit/character-kit';
import { ALL_CHARACTER_HAIRS, type CharacterProfileConfig } from '@vectorkit/style-characters';
import { CharacterSwatchRow } from '../CharacterSwatchRow';
import { HAIR_LABELS } from '../characterLabels';
import { TraitChoiceGrid } from '../TraitChoiceGrid';

interface HairStyleTabProps {
  profilePool: CharacterProfileConfig;
  activeMode: RenderMode;
  showCrossProfile: boolean;
  traits: Record<string, unknown>;
  resolvedExtra: Record<string, unknown>;
  lockedTraits: string[];
  getSingleColor: (key: string) => string | undefined;
  getResolvedString: (key: string) => string | undefined;
  onToggleCrossProfile: () => void;
  onChangeTrait: (key: string, val: unknown) => void;
  onChangeColorTrait: (key: string, hex: string | undefined) => void;
  onToggleLock: (key: string, fallbackValue?: unknown) => void;
}

/**
 * 面板页签二：发型库筛选与发色调控（支持按当前题材过滤或跨题材混搭）
 */
export function HairStyleTab({
  profilePool,
  activeMode,
  showCrossProfile,
  traits,
  resolvedExtra,
  lockedTraits,
  getSingleColor,
  getResolvedString,
  onToggleCrossProfile,
  onChangeTrait,
  onChangeColorTrait,
  onToggleLock,
}: HairStyleTabProps) {
  const hairOptions = showCrossProfile ? ALL_CHARACTER_HAIRS : profilePool.hairs;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E4E2DC]">
        <div>
          <h3 className="text-sm font-medium text-[#121210]">发型库范围</h3>
          <p className="text-xs text-[#57544F] mt-0.5">
            默认展示当前题材流派精选发型，可开启跨系混搭全部 {ALL_CHARACTER_HAIRS.length} 款造型。
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleCrossProfile}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 cursor-pointer ${
            showCrossProfile
              ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
              : 'bg-[#F8F7F4] text-[#121210] border-[#E4E2DC]'
          }`}
        >
          {showCrossProfile
            ? `跨系混搭已开启 (${ALL_CHARACTER_HAIRS.length}款)`
            : '显示跨系全部发型'}
        </button>
      </div>

      <TraitChoiceGrid
        label="发型造型"
        traitKey="hair"
        options={hairOptions}
        labelMap={HAIR_LABELS}
        traits={traits}
        resolvedExtra={resolvedExtra}
        isLocked={lockedTraits.includes('hair')}
        onChangeTrait={onChangeTrait}
        onToggleLock={onToggleLock}
      />

      {activeMode === 'characterColor' && (
        <CharacterSwatchRow
          label="发色选集"
          colors={profilePool.hairColors}
          activeHex={getSingleColor('hairColor')}
          resolvedHex={getResolvedString('hairColor')}
          isLocked={lockedTraits.includes('hairColor')}
          onSelect={(hex) => onChangeColorTrait('hairColor', hex)}
          onToggleLock={(hex) => onToggleLock('hairColor', hex ? [hex] : undefined)}
        />
      )}
    </div>
  );
}
