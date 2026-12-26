import type { RenderMode } from '@vectorkit/character-kit';
import type { CharacterProfileConfig } from '@vectorkit/style-characters';
import { CharacterSwatchRow } from '../CharacterSwatchRow';
import {
  BROW_LABELS,
  CHEEK_LABELS,
  EAR_STYLE_LABELS,
  EYE_LABELS,
  FACE_LABELS,
  MOUTH_LABELS,
  NOSE_LABELS,
} from '../characterLabels';
import { TraitChoiceGrid } from '../TraitChoiceGrid';

interface HeadFeaturesTabProps {
  profilePool: CharacterProfileConfig;
  activeMode: RenderMode;
  traits: Record<string, unknown>;
  resolvedExtra: Record<string, unknown>;
  lockedTraits: string[];
  getSingleColor: (key: string) => string | undefined;
  getResolvedString: (key: string) => string | undefined;
  onChangeTrait: (key: string, val: unknown) => void;
  onChangeColorTrait: (key: string, hex: string | undefined) => void;
  onToggleLock: (key: string, fallbackValue?: unknown) => void;
}

const EAR_STYLE_OPTIONS = ['human', 'elf'];

/**
 * 面板页签一：面部轮廓、耳部形态、肤色与五官神态
 */
export function HeadFeaturesTab({
  profilePool,
  activeMode,
  traits,
  resolvedExtra,
  lockedTraits,
  getSingleColor,
  getResolvedString,
  onChangeTrait,
  onChangeColorTrait,
  onToggleLock,
}: HeadFeaturesTabProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pb-4 border-b border-[#E4E2DC]">
        <TraitChoiceGrid
          label="面部轮廓"
          traitKey="face"
          options={profilePool.faces}
          labelMap={FACE_LABELS}
          traits={traits}
          resolvedExtra={resolvedExtra}
          isLocked={lockedTraits.includes('face')}
          compact
          onChangeTrait={onChangeTrait}
          onToggleLock={onToggleLock}
        />

        <TraitChoiceGrid
          label="耳部形态"
          traitKey="earStyle"
          options={EAR_STYLE_OPTIONS}
          labelMap={EAR_STYLE_LABELS}
          traits={traits}
          resolvedExtra={resolvedExtra}
          isLocked={lockedTraits.includes('earStyle')}
          compact
          onChangeTrait={onChangeTrait}
          onToggleLock={onToggleLock}
        />
      </div>

      {activeMode === 'characterColor' && (
        <div className="pb-4 border-b border-[#E4E2DC]">
          <CharacterSwatchRow
            label="肤色基调"
            colors={profilePool.skinColors}
            activeHex={getSingleColor('skinColor')}
            resolvedHex={getResolvedString('skinColor')}
            isLocked={lockedTraits.includes('skinColor')}
            onSelect={(hex) => onChangeColorTrait('skinColor', hex)}
            onToggleLock={(hex) => onToggleLock('skinColor', hex ? [hex] : undefined)}
          />
        </div>
      )}

      <TraitChoiceGrid
        label="眼部神态"
        traitKey="eyes"
        options={profilePool.eyes}
        labelMap={EYE_LABELS}
        traits={traits}
        resolvedExtra={resolvedExtra}
        isLocked={lockedTraits.includes('eyes')}
        onChangeTrait={onChangeTrait}
        onToggleLock={onToggleLock}
      />

      <TraitChoiceGrid
        label="眉形弧度"
        traitKey="brows"
        options={profilePool.brows}
        labelMap={BROW_LABELS}
        traits={traits}
        resolvedExtra={resolvedExtra}
        isLocked={lockedTraits.includes('brows')}
        onChangeTrait={onChangeTrait}
        onToggleLock={onToggleLock}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pb-4 border-b border-[#E4E2DC]">
        <TraitChoiceGrid
          label="鼻部线条"
          traitKey="nose"
          options={profilePool.noses}
          labelMap={NOSE_LABELS}
          traits={traits}
          resolvedExtra={resolvedExtra}
          isLocked={lockedTraits.includes('nose')}
          compact
          onChangeTrait={onChangeTrait}
          onToggleLock={onToggleLock}
        />

        <TraitChoiceGrid
          label="颊彩与雀斑"
          traitKey="cheek"
          options={profilePool.cheeks}
          labelMap={CHEEK_LABELS}
          traits={traits}
          resolvedExtra={resolvedExtra}
          isLocked={lockedTraits.includes('cheek')}
          compact
          onChangeTrait={onChangeTrait}
          onToggleLock={onToggleLock}
        />
      </div>

      <TraitChoiceGrid
        label="唇部情绪"
        traitKey="mouth"
        options={profilePool.mouths}
        labelMap={MOUTH_LABELS}
        traits={traits}
        resolvedExtra={resolvedExtra}
        isLocked={lockedTraits.includes('mouth')}
        onChangeTrait={onChangeTrait}
        onToggleLock={onToggleLock}
      />
    </div>
  );
}
