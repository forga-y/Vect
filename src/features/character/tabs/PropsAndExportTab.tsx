import { Check, Code2, Copy } from 'lucide-react';
import type { RenderMode } from '@vectorkit/character-kit';
import {
  ALL_CHARACTER_ACCESSORIES,
  type CharacterProfileConfig,
} from '@vectorkit/style-characters';
import { CharacterSwatchRow } from '../CharacterSwatchRow';
import { ACCESSORY_LABELS } from '../characterLabels';
import { TraitChoiceGrid } from '../TraitChoiceGrid';

interface PropsAndExportTabProps {
  profilePool: CharacterProfileConfig;
  activeMode: RenderMode;
  showCrossProfile: boolean;
  traits: Record<string, unknown>;
  resolvedExtra: Record<string, unknown>;
  lockedTraits: string[];
  accProb: number;
  codeSnippet: string;
  copiedCode: boolean;
  getSingleColor: (key: string) => string | undefined;
  getResolvedString: (key: string) => string | undefined;
  onChangeTrait: (key: string, val: unknown) => void;
  onChangeColorTrait: (key: string, hex: string | undefined) => void;
  onToggleLock: (key: string, fallbackValue?: unknown) => void;
  onCopyCode: () => void;
}

/**
 * 面板页签五：眼镜/头饰/手持器物、墨色色板与工程调用代码导出
 */
export function PropsAndExportTab({
  profilePool,
  activeMode,
  showCrossProfile,
  traits,
  resolvedExtra,
  lockedTraits,
  accProb,
  codeSnippet,
  copiedCode,
  getSingleColor,
  getResolvedString,
  onChangeTrait,
  onChangeColorTrait,
  onToggleLock,
  onCopyCode,
}: PropsAndExportTabProps) {
  const accessoryOptions = showCrossProfile
    ? ALL_CHARACTER_ACCESSORIES
    : profilePool.accessories;

  return (
    <div className="space-y-5">
      <TraitChoiceGrid
        label="眼镜、头饰与随身器物"
        traitKey="accessories"
        options={accessoryOptions}
        labelMap={ACCESSORY_LABELS}
        traits={traits}
        resolvedExtra={resolvedExtra}
        isLocked={lockedTraits.includes('accessories')}
        onChangeTrait={onChangeTrait}
        onToggleLock={onToggleLock}
      />

      <div className="p-4 bg-[#F8F7F4] rounded-xl border border-[#E4E2DC] space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#121210]">配饰出现概率</span>
          <span className="font-mono tabular-nums text-[#1D4ED8]">{accProb}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={accProb}
          onChange={(e) => onChangeTrait('accessoriesProbability', Number(e.target.value))}
          className="w-full accent-[#1D4ED8] cursor-pointer"
        />
      </div>

      {activeMode === 'characterColor' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-1">
          <CharacterSwatchRow
            label="镜框色调"
            colors={profilePool.glassesColors}
            activeHex={getSingleColor('glassesColor')}
            resolvedHex={getResolvedString('glassesColor')}
            isLocked={lockedTraits.includes('glassesColor')}
            onSelect={(hex) => onChangeColorTrait('glassesColor', hex)}
            onToggleLock={(hex) => onToggleLock('glassesColor', hex ? [hex] : undefined)}
          />
          <CharacterSwatchRow
            label="配饰主色"
            colors={profilePool.accessoryColors}
            activeHex={getSingleColor('accessoryColor')}
            resolvedHex={getResolvedString('accessoryColor')}
            isLocked={lockedTraits.includes('accessoryColor')}
            onSelect={(hex) => onChangeColorTrait('accessoryColor', hex)}
            onToggleLock={(hex) => onToggleLock('accessoryColor', hex ? [hex] : undefined)}
          />
          <CharacterSwatchRow
            label="线条墨色"
            colors={profilePool.inkColors}
            activeHex={getSingleColor('inkColor')}
            resolvedHex={getResolvedString('inkColor')}
            isLocked={lockedTraits.includes('inkColor')}
            onSelect={(hex) => onChangeColorTrait('inkColor', hex)}
            onToggleLock={(hex) => onToggleLock('inkColor', hex ? [hex] : undefined)}
          />
        </div>
      )}

      <div className="pt-5 border-t border-[#E4E2DC] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-medium text-[#121210]">
            <Code2 className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
            <span>工程调用片段（@vectorkit/character-kit + @vectorkit/style-characters）</span>
          </div>
          <button
            type="button"
            onClick={onCopyCode}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#F8F7F4] border border-[#E4E2DC] hover:border-[#121210] rounded-lg cursor-pointer whitespace-nowrap"
          >
            {copiedCode ? (
              <Check className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{copiedCode ? '已复制' : '复制代码'}</span>
          </button>
        </div>
        <pre className="p-4 bg-[#121210] text-[#F8F7F4] rounded-xl text-xs font-mono overflow-x-auto leading-relaxed">
          <code>{codeSnippet}</code>
        </pre>
      </div>
    </div>
  );
}
