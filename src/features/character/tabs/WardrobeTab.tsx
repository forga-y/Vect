import type { RenderMode } from '@vectorkit/character-kit';
import {
  ALL_CHARACTER_CLOTHINGS,
  ALL_CHARACTER_SHOES,
  type CharacterProfileConfig,
} from '@vectorkit/style-characters';
import { CharacterSwatchRow } from '../CharacterSwatchRow';
import { CLOTHING_LABELS, SHOE_LABELS } from '../characterLabels';
import { TraitChoiceGrid } from '../TraitChoiceGrid';
import { getHiddenTraits } from '../../../utils/inspectorConfig';

interface WardrobeTabProps {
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
 * 面板页签四：上装套装、服饰色板与鞋履搭配
 */
export function WardrobeTab({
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
}: WardrobeTabProps) {
  const clothingOptions = showCrossProfile ? ALL_CHARACTER_CLOTHINGS : profilePool.clothings;
  const shoeOptions = showCrossProfile ? ALL_CHARACTER_SHOES : profilePool.shoes;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E4E2DC]">
        <div>
          <h3 className="text-sm font-medium text-[#121210]">穿搭风格范围</h3>
          <p className="text-xs text-[#57544F] mt-0.5">
            支持单独筛选当前风格穿搭，或混搭 {ALL_CHARACTER_CLOTHINGS.length} 套现代及新中式服饰。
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
            ? `混搭全部 ${ALL_CHARACTER_CLOTHINGS.length} 套服饰`
            : '显示跨系全部服饰'}
        </button>
      </div>

      <TraitChoiceGrid
        label="上装与套装款式"
        traitKey="clothing"
        options={clothingOptions}
        labelMap={CLOTHING_LABELS}
        traits={traits}
        resolvedExtra={resolvedExtra}
        isLocked={lockedTraits.includes('clothing')}
        onChangeTrait={onChangeTrait}
        onToggleLock={onToggleLock}
      />

      {activeMode === 'characterColor' && (
        <div className="pb-4 border-b border-[#E4E2DC]">
          <CharacterSwatchRow
            label="服饰主色调"
            colors={profilePool.clothingColors}
            activeHex={getSingleColor('clothingColor')}
            resolvedHex={getResolvedString('clothingColor')}
            isLocked={lockedTraits.includes('clothingColor')}
            onSelect={(hex) => onChangeColorTrait('clothingColor', hex)}
            onToggleLock={(hex) => onToggleLock('clothingColor', hex ? [hex] : undefined)}
          />
        </div>
      )}

      <TraitChoiceGrid
        label="鞋履搭配（画布向下滚动看全身即可预览）"
        traitKey="shoes"
        options={shoeOptions}
        labelMap={SHOE_LABELS}
        traits={traits}
        resolvedExtra={resolvedExtra}
        isLocked={lockedTraits.includes('shoes')}
        onChangeTrait={onChangeTrait}
        onToggleLock={onToggleLock}
      />

      {activeMode === 'characterColor' && !getHiddenTraits(resolvedExtra).has('shoeColor') && (
        <CharacterSwatchRow
          label="鞋履配色"
          colors={profilePool.shoeColors}
          activeHex={getSingleColor('shoeColor')}
          resolvedHex={getResolvedString('shoeColor')}
          isLocked={lockedTraits.includes('shoeColor')}
          onSelect={(hex) => onChangeColorTrait('shoeColor', hex)}
          onToggleLock={(hex) => onToggleLock('shoeColor', hex ? [hex] : undefined)}
        />
      )}
    </div>
  );
}
