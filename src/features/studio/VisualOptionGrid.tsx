import { Check, Dices, Link2 } from 'lucide-react';
import { useMemo } from 'react';
import {
  getOptionVisualPreview,
  parseOptionPreviewConfig,
  type OptionPreviewAspect,
} from '../../lib/styleEngine';
import type { SvgStyleId } from '../../types/avatar';
import { getOptionConstraint, getSchemaOptionLabel } from '../../utils/inspectorConfig';

interface VisualOptionGridProps {
  styleId?: SvgStyleId;
  seed: string;
  traitKey: string;
  visibleOptions: string[];
  activeSingle: string;
  activeTraits: Record<string, unknown>;
  resolvedExtra: Record<string, unknown>;
  onSelect: (value: string[] | undefined) => void;
}

const ASPECT_CLASS_MAP: Record<OptionPreviewAspect, string> = {
  portrait: 'aspect-[3/4]',
  wide: 'aspect-[16/10]',
  square: 'aspect-square',
};

function formatCompactOptionName(traitKey: string, optionValue: string): string {
  const mapped = getSchemaOptionLabel(traitKey, optionValue);
  if (mapped) return mapped;
  if (optionValue === 'none') return '空置';
  const variantMatch = optionValue.match(/^variant(\d+)$/i);
  if (variantMatch) return `样式 ${variantMatch[1]}`;
  const numberedMatch = optionValue.match(/^(short|long|straight|curly|wavy)(\d+)$/i);
  if (numberedMatch) return `${numberedMatch[1]} ${numberedMatch[2]}`;
  return optionValue;
}

function SwatchBar({ colors }: { colors: string[] }) {
  const safeColors = colors.length > 0 ? colors : ['#E4E2DC'];
  return (
    <div className="w-full h-11 rounded-lg overflow-hidden flex border border-[#E4E2DC]/90 bg-[#F8F7F4]">
      {safeColors.map((hex, index) => {
        const isTransparent = hex === 'transparent';
        const flexGrow = safeColors.length === 4 && index === 3 ? 0.55 : 1;
        return (
          <span
            key={`${hex}-${index}`}
            style={{
              flexGrow,
              backgroundColor: isTransparent ? 'transparent' : hex.startsWith('#') ? hex : `#${hex}`,
              backgroundImage: isTransparent
                ? 'radial-gradient(#cfccc2 1px, transparent 1px)'
                : undefined,
              backgroundSize: isTransparent ? '5px 5px' : undefined,
            }}
          />
        );
      })}
    </div>
  );
}

/**
 * 参数图示化选件网格：
 * - 支持多色条色板（swatch）、引擎裁剪局部图示（render + viewBox）与通用 SVG 微缩渲染；
 * - 卡片内仅保留精简中文标签，开发者 ID 与联动约束信息收敛至悬浮提示中。
 */
export function VisualOptionGrid({
  styleId,
  seed,
  traitKey,
  visibleOptions,
  activeSingle,
  activeTraits,
  resolvedExtra,
  onSelect,
}: VisualOptionGridProps) {
  const previewConfig = useMemo(
    () => parseOptionPreviewConfig(resolvedExtra),
    [resolvedExtra]
  );
  const isSwatchTrait = previewConfig[traitKey]?.kind === 'swatch';

  const renderedItems = useMemo(
    () =>
      visibleOptions.map((opt) => {
        const preview = styleId
          ? getOptionVisualPreview({
              styleId,
              seed,
              resolvedExtra,
              traitKey,
              optionValue: opt,
              activeTraits,
            })
          : null;
        return { opt, preview };
      }),
    [styleId, seed, resolvedExtra, traitKey, visibleOptions, activeTraits]
  );

  const primaryAspect: OptionPreviewAspect =
    renderedItems.find((item) => item.preview)?.preview?.aspect ?? 'square';

  const gridColsClass = isSwatchTrait
    ? 'grid-cols-2 @[360px]:grid-cols-3'
    : primaryAspect === 'portrait'
      ? 'grid-cols-2 @[380px]:grid-cols-3'
      : 'grid-cols-3 @[390px]:grid-cols-4';

  const autoTileAspectClass = isSwatchTrait
    ? 'h-11'
    : ASPECT_CLASS_MAP[primaryAspect];

  return (
    <div className={`grid ${gridColsClass} gap-2`}>
      {/* 随种子自动卡片 */}
      <button
        type="button"
        title="解除手动锁定，跟随当前画布种子自动生成"
        onClick={() => onSelect(undefined)}
        className={`group relative flex flex-col p-1.5 rounded-xl border text-left transition-all duration-150 cursor-pointer ${
          activeSingle === 'auto'
            ? 'border-[#121210] bg-[#FFFFFF] ring-1 ring-[#121210]/15 shadow-xs'
            : 'border-[#E4E2DC] bg-[#F8F7F4]/70 hover:border-[#121210]/60 hover:bg-[#FFFFFF]'
        }`}
      >
        <div
          className={`w-full ${autoTileAspectClass} rounded-lg flex flex-col items-center justify-center gap-1 border border-dashed transition-colors ${
            activeSingle === 'auto'
              ? 'bg-[#121210] border-[#121210] text-white'
              : 'bg-[#F8F7F4] border-[#D8D4CA] text-[#57544F] group-hover:text-[#121210]'
          }`}
        >
          <Dices className="w-4 h-4" aria-hidden="true" />
        </div>
        <span
          className={`mt-1.5 px-0.5 text-[11px] font-medium text-center truncate w-full ${
            activeSingle === 'auto' ? 'text-[#121210]' : 'text-[#57544F]'
          }`}
        >
          随种子
        </span>
      </button>

      {renderedItems.map(({ opt, preview }) => {
        const isSelected = activeSingle === opt;
        const label = formatCompactOptionName(traitKey, opt);
        const constraint = getOptionConstraint(resolvedExtra, traitKey, opt);
        const tooltipText = constraint?.reason
          ? `${label}（${constraint.reason}）`
          : `${label} · ${opt}`;

        return (
          <button
            key={opt}
            type="button"
            title={tooltipText}
            onClick={() => onSelect([opt])}
            className={`group relative flex flex-col p-1.5 rounded-xl border text-left transition-all duration-150 cursor-pointer ${
              isSelected
                ? 'border-[#1D4ED8] bg-[#EFF6FF]/65 ring-1 ring-[#1D4ED8]/25 shadow-xs'
                : 'border-[#E4E2DC] bg-[#FFFFFF] hover:border-[#121210]/65'
            }`}
          >
            {preview?.kind === 'swatch' ? (
              <SwatchBar colors={preview.colors} />
            ) : preview?.kind === 'image' ? (
              <div
                className={`w-full ${ASPECT_CLASS_MAP[preview.aspect]} rounded-lg overflow-hidden bg-[#F8F7F4] border border-[#E4E2DC]/60 flex items-center justify-center`}
              >
                <img
                  src={preview.dataUri}
                  alt={label}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain transition-transform duration-150 ease-out group-hover:scale-[1.04]"
                />
              </div>
            ) : (
              <div
                className={`w-full ${autoTileAspectClass} rounded-lg bg-[#F8F7F4] border border-[#E4E2DC]/60 flex items-center justify-center px-1.5`}
              >
                <span className="text-[11px] font-medium text-[#57544F] truncate">
                  {label}
                </span>
              </div>
            )}

            <div className="mt-1.5 px-0.5 flex items-center justify-center gap-1 w-full min-w-0">
              {constraint?.reason && (
                <Link2
                  className="w-2.5 h-2.5 text-[#1D4ED8] shrink-0"
                  aria-hidden="true"
                />
              )}
              <span
                className={`text-[11px] font-medium truncate ${
                  isSelected ? 'text-[#1D4ED8]' : 'text-[#121210]'
                }`}
              >
                {label}
              </span>
            </div>

            {isSelected && (
              <span
                aria-hidden="true"
                className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-[#1D4ED8] text-white flex items-center justify-center shadow-xs"
              >
                <Check className="w-2.5 h-2.5 stroke-[2.5]" />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
