import { useMemo, useState } from 'react';
import {
  resolveCharacterCamera,
  type CharacterFramingId,
  type CharacterProfileId,
  type RenderMode,
} from '@vectorkit/character-kit';
import { CHARACTER_CATEGORIES } from '@vectorkit/style-characters';
import { AvatarCanvas } from '../../components/AvatarCanvas';
import type { CuratedStyleEntry } from '../../types/avatar';
import { RENDER_FINISH_LABELS } from './characterLabels';
import { CHARACTER_STYLE_PRESETS } from './characterPresets';

interface CharacterStudioHeaderProps {
  entry: CuratedStyleEntry;
  profile: CharacterProfileId;
  framing: CharacterFramingId;
  activeMode: RenderMode;
  onSelectStyle: (profile: CharacterProfileId) => void;
}

/**
 * 角色生成器顶部控制头（一级分类筛选 + 二级风格标本卡）
 * 信息架构规范：
 * - 一级分类条（全部流派 / 现代都市 / 中国风 / 日系与二次元 / 森系与扁平插画）用于浏览与筛选；
 * - 二级风格卡展示具体视觉主题，同一角色下通过左侧画布滚轮无缝切半身/全身，画布工具栏切彩稿/白模/线稿。
 */
export function CharacterStudioHeader({
  entry,
  profile,
  framing,
  activeMode,
  onSelectStyle,
}: CharacterStudioHeaderProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const finishInfo = RENDER_FINISH_LABELS[activeMode];
  const cameraInfo = resolveCharacterCamera(framing);

  const visiblePresets = useMemo(() => {
    if (selectedCategory === 'all') return CHARACTER_STYLE_PRESETS;
    return CHARACTER_STYLE_PRESETS.filter((preset) => preset.categoryId === selectedCategory);
  }, [selectedCategory]);

  return (
    <header className="pb-6 border-b border-[#E4E2DC] space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#57544F]">
            <span>独立参数化角色引擎</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{entry.packageName}</span>
            <span aria-hidden="true">·</span>
            <span>
              {cameraInfo.label} {cameraInfo.aspectDimensionsLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#1D4ED8] font-medium">{finishInfo.label}</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#121210]">
            角色生成器
          </h1>
        </div>

        <p className="text-xs text-[#57544F] max-w-md leading-relaxed">
          先选定一级分类与具体风格流派；在下方画布区域上下滚动鼠标滚轮，即可对同一角色无缝推拉切换「半身特写」与「全身立绘」。
        </p>
      </div>

      {/* 一级分类浏览筛选条 */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-[#121210] text-white border-[#121210]'
              : 'bg-[#FFFFFF] text-[#57544F] border-[#E4E2DC] hover:border-[#121210] hover:text-[#121210]'
          }`}
        >
          全部流派 ({CHARACTER_STYLE_PRESETS.length})
        </button>

        {CHARACTER_CATEGORIES.map((category) => {
          const active = selectedCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => setSelectedCategory(category.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#121210] text-white border-[#121210]'
                  : 'bg-[#FFFFFF] text-[#57544F] border-[#E4E2DC] hover:border-[#121210] hover:text-[#121210]'
              }`}
            >
              {category.name} ({category.subStyleIds.length})
            </button>
          );
        })}
      </div>

      {/* 二级具体风格选择器（紧凑 4 列标本网格） */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {visiblePresets.map((preset) => {
          const active = profile === preset.profile;
          return (
            <button
              key={preset.styleId}
              type="button"
              onClick={() => onSelectStyle(preset.profile)}
              className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#EFF4FF] border-[#1D4ED8]/60 shadow-2xs'
                  : 'bg-[#FFFFFF] border-[#E4E2DC] hover:border-[#121210]'
              }`}
            >
              <div className="w-12 h-12 rounded-lg overflow-hidden border border-[#E4E2DC] shrink-0 bg-[#F8F7F4]">
                <AvatarCanvas
                  state={preset.previewState}
                  alt={preset.label}
                  className="w-full h-full"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-xs font-semibold text-[#121210] truncate">
                    {preset.label}
                  </span>
                  <span className="text-[10px] font-mono text-[#57544F] shrink-0 truncate max-w-[78px]">
                    {preset.categoryLabel}
                  </span>
                </div>
                <p className="text-[11px] text-[#57544F] truncate mt-1">{preset.sublabel}</p>
              </div>
            </button>
          );
        })}
      </div>
    </header>
  );
}
