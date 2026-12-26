import { Lock, Unlock } from 'lucide-react';
import { getHiddenTraits, getOptionConstraint } from '../../utils/inspectorConfig';

interface TraitChoiceGridProps {
  label: string;
  traitKey: string;
  options: string[];
  labelMap: Record<string, string>;
  traits: Record<string, unknown>;
  resolvedExtra: Record<string, unknown>;
  isLocked: boolean;
  compact?: boolean;
  onChangeTrait: (key: string, val: unknown) => void;
  onToggleLock: (key: string, fallbackValue?: unknown) => void;
}

/**
 * 角色部件特征单选网格（支持「随种子自动 / 手动固定 / 单部位锁定 / 动态规则裁剪」）
 */
export function TraitChoiceGrid({
  label,
  traitKey,
  options,
  labelMap,
  traits,
  resolvedExtra,
  isLocked,
  compact = false,
  onChangeTrait,
  onToggleLock,
}: TraitChoiceGridProps) {
  const hiddenTraits = getHiddenTraits(resolvedExtra);
  if (hiddenTraits.has(traitKey)) {
    return null;
  }

  const visibleOptions = options.filter((opt) => {
    const constraint = getOptionConstraint(resolvedExtra, traitKey, opt);
    return constraint?.allowed !== false;
  });

  if (visibleOptions.length === 0) {
    return null;
  }

  const selected = Array.isArray(traits[traitKey]) ? (traits[traitKey] as string[])[0] : undefined;
  const resolved =
    typeof resolvedExtra[traitKey] === 'string' ? (resolvedExtra[traitKey] as string) : undefined;
  const effective = selected ?? resolved;

  return (
    <div
      className={
        compact ? 'space-y-2' : 'space-y-2 pb-4 border-b border-[#E4E2DC] last:border-b-0'
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm font-medium text-[#121210] whitespace-nowrap">{label}</span>
          {effective && (
            <span className="text-xs text-[#8A867E] truncate">
              {labelMap[effective] ?? effective}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {selected && (
            <button
              type="button"
              onClick={() => onChangeTrait(traitKey, undefined)}
              className="text-[11px] text-[#57544F] hover:text-[#121210] underline underline-offset-2 cursor-pointer whitespace-nowrap"
            >
              随种子
            </button>
          )}
          <button
            type="button"
            onClick={() => onToggleLock(traitKey, effective ? [effective] : undefined)}
            title={isLocked ? '点击解锁：随种子随机变化' : '锁定当前部位：随机时保留'}
            className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
              isLocked
                ? 'bg-[#EFF4FF] text-[#1D4ED8] border-[#1D4ED8]/40 font-medium'
                : 'bg-[#F8F7F4] text-[#57544F] border-[#E4E2DC] hover:text-[#121210]'
            }`}
          >
            {isLocked ? (
              <Lock className="w-3 h-3" aria-hidden="true" />
            ) : (
              <Unlock className="w-3 h-3" aria-hidden="true" />
            )}
            <span>{isLocked ? '已锁定' : '锁定'}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {visibleOptions.map((opt) => {
          const isManual = selected === opt;
          const isSeedPicked = !selected && resolved === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChangeTrait(traitKey, isManual ? undefined : [opt])}
              title={
                isManual
                  ? '已手动微调，再次点击恢复随种子生成'
                  : isSeedPicked
                  ? '当前种子默认选定，点击可手动微调'
                  : undefined
              }
              className={`px-2.5 py-1.5 text-xs rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isManual
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : isSeedPicked
                  ? 'bg-[#F1EFE9] text-[#121210] border-[#121210]/45 font-medium'
                  : 'bg-[#FFFFFF] text-[#57544F] border-[#E4E2DC] hover:border-[#121210] hover:text-[#121210]'
              }`}
            >
              {labelMap[opt] ?? opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
