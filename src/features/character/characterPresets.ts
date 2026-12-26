import type { CharacterProfileId, RenderMode, SubStyleConfig } from '@vectorkit/character-kit';
import { CHARACTER_CATEGORIES, CHARACTER_SUB_STYLES } from '@vectorkit/style-characters';
import type { AvatarRenderState, CanonicalCharacterStyleId } from '../../types/avatar';
import { RENDER_FINISH_LABELS } from './characterLabels';

/**
 * 风格优先起步定义（Style-First Presets，结合一级分类与二级具体风格元数据）
 * 一级分类（现代都市 / 中国风）决定用户浏览大类；二级风格决定实际画风、调色板与素材兼容规则。
 */
export interface CharacterStylePreset {
  profile: CharacterProfileId;
  categoryId: string;
  categoryLabel: string;
  styleId: CanonicalCharacterStyleId;
  label: string;
  englishLabel: string;
  sublabel: string;
  previewState: AvatarRenderState;
}

const categoryNameMap = new Map(CHARACTER_CATEGORIES.map((c) => [c.id, c.name]));

function buildPresetFromSubStyle(sub: SubStyleConfig): CharacterStylePreset {
  return {
    profile: sub.profileId,
    categoryId: sub.categoryId,
    categoryLabel: categoryNameMap.get(sub.categoryId) ?? sub.categoryId,
    styleId: sub.id,
    label: sub.name,
    englishLabel: sub.englishName,
    sublabel: sub.artDirection || sub.shortDesc,
    previewState: {
      styleId: sub.id,
      core: {
        seed: sub.recommendedSeeds[0] ?? 'Character-Seed',
        flip: false,
        rotate: 0,
        scale: 100,
        radius: 16,
        translateX: 0,
        translateY: 0,
        backgroundColor: [sub.featuredBackground || 'f8f7f4'],
        backgroundType: ['solid'],
        backgroundRotation: 0,
      },
      traits: (sub.previewTraits as Record<string, unknown>) ?? {
        framing: ['portrait'],
        renderMode: ['characterColor'],
        pose: ['standingCalm'],
      },
    },
  };
}

/** 由 `@vectorkit/style-characters` 的 CHARACTER_SUB_STYLES 自动投影生成，扩展新风格零前端改造成本 */
export const CHARACTER_STYLE_PRESETS: CharacterStylePreset[] =
  CHARACTER_SUB_STYLES.map(buildPresetFromSubStyle);

export const STAGE_BG_SWATCHES = [
  'f8f7f4',
  'dbeafe',
  'f5f1e8',
  'e8ece6',
  'e0e7ff',
  '0f172a',
  'transparent',
];

export const CUSTOMIZABLE_TRAIT_KEYS = new Set([
  'face',
  'skinColor',
  'eyes',
  'brows',
  'nose',
  'mouth',
  'cheek',
  'hair',
  'hairColor',
  'bodyType',
  'pose',
  'handGesture',
  'clothing',
  'clothingColor',
  'shoes',
  'shoeColor',
  'accessories',
  'glassesColor',
  'accessoryColor',
  'inkColor',
]);

export const RENDER_FINISH_OPTIONS: {
  id: RenderMode;
  label: string;
  desc: string;
}[] = (['characterColor', 'clayWhite', 'lineSketch'] as RenderMode[]).map((mode) => ({
  id: mode,
  label: RENDER_FINISH_LABELS[mode].label,
  desc: RENDER_FINISH_LABELS[mode].desc,
}));
