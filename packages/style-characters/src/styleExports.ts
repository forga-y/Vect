import type { VectorGenerator } from '@vectorkit/vector-core';
import {
  createCharacterStyleFromSubStyle,
  type CharacterAvatarOptions,
} from '@vectorkit/character-kit';
import {
  ANIME_SUBSTYLE,
  CHARACTER_SUB_STYLES,
  FLAT_ILLUSTRATION_SUBSTYLE,
  JAPANESE_CASUAL_SUBSTYLE,
  KOREAN_CHIC_SUBSTYLE,
  MODERN_COMMUTE_SUBSTYLE,
  MORI_NATURE_SUBSTYLE,
  NEW_CHINESE_SUBSTYLE,
  Y2K_RETRO_SUBSTYLE,
} from './catalog';
import { DEFAULT_CHARACTER_REGISTRY } from './renderers';

/**
 * 角色风格 VectorGenerator 实例导出模块
 * 职责边界：
 * - 所有正式风格与历史兼容别名均直接遵循 @vectorkit/vector-core 的 VectorGenerator 契约；
 * - 彻底移除 @dicebear/core 类型耦合。
 */

export const characterModernStyle: VectorGenerator<CharacterAvatarOptions> =
  createCharacterStyleFromSubStyle({
    subStyle: MODERN_COMMUTE_SUBSTYLE,
    registry: DEFAULT_CHARACTER_REGISTRY,
    titleOverride: 'VectorKit Character — 都市通勤',
  });

export const characterChineseStyle: VectorGenerator<CharacterAvatarOptions> =
  createCharacterStyleFromSubStyle({
    subStyle: NEW_CHINESE_SUBSTYLE,
    registry: DEFAULT_CHARACTER_REGISTRY,
    titleOverride: 'VectorKit Character — 东方新中式',
  });

export const characterMoriStyle: VectorGenerator<CharacterAvatarOptions> =
  createCharacterStyleFromSubStyle({
    subStyle: MORI_NATURE_SUBSTYLE,
    registry: DEFAULT_CHARACTER_REGISTRY,
    titleOverride: 'VectorKit Character — 森系自然',
  });

export const characterJapaneseCasualStyle: VectorGenerator<CharacterAvatarOptions> =
  createCharacterStyleFromSubStyle({
    subStyle: JAPANESE_CASUAL_SUBSTYLE,
    registry: DEFAULT_CHARACTER_REGISTRY,
    titleOverride: 'VectorKit Character — 日系清新',
  });

export const characterAnimeStyle: VectorGenerator<CharacterAvatarOptions> =
  createCharacterStyleFromSubStyle({
    subStyle: ANIME_SUBSTYLE,
    registry: DEFAULT_CHARACTER_REGISTRY,
    titleOverride: 'VectorKit Character — 二次元',
  });

export const characterY2kStyle: VectorGenerator<CharacterAvatarOptions> =
  createCharacterStyleFromSubStyle({
    subStyle: Y2K_RETRO_SUBSTYLE,
    registry: DEFAULT_CHARACTER_REGISTRY,
    titleOverride: 'VectorKit Character — Y2K 千禧风',
  });

export const characterFlatStyle: VectorGenerator<CharacterAvatarOptions> =
  createCharacterStyleFromSubStyle({
    subStyle: FLAT_ILLUSTRATION_SUBSTYLE,
    registry: DEFAULT_CHARACTER_REGISTRY,
    titleOverride: 'VectorKit Character — 扁平插画',
  });

export const characterKoreanChicStyle: VectorGenerator<CharacterAvatarOptions> =
  createCharacterStyleFromSubStyle({
    subStyle: KOREAN_CHIC_SUBSTYLE,
    registry: DEFAULT_CHARACTER_REGISTRY,
    titleOverride: 'VectorKit Character — 韩系时尚',
  });

const SUB_STYLE_EXPORTS_MAP: Record<string, VectorGenerator<CharacterAvatarOptions>> = {
  characterModern: characterModernStyle,
  characterChinese: characterChineseStyle,
  characterMori: characterMoriStyle,
  characterJapaneseCasual: characterJapaneseCasualStyle,
  characterAnime: characterAnimeStyle,
  characterY2k: characterY2kStyle,
  characterFlat: characterFlatStyle,
  characterKoreanChic: characterKoreanChicStyle,
};

/** 按二级风格 ID 获取对应运行时 VectorGenerator 实例 */
export const CHARACTER_STYLE_EXPORTS: Record<
  string,
  { style: VectorGenerator<CharacterAvatarOptions>; varName: string }
> = Object.fromEntries(
  CHARACTER_SUB_STYLES.map((sub) => [
    sub.id,
    {
      style:
        SUB_STYLE_EXPORTS_MAP[sub.id] ??
        createCharacterStyleFromSubStyle({
          subStyle: sub,
          registry: DEFAULT_CHARACTER_REGISTRY,
        }),
      varName: `${sub.id}Style`,
    },
  ])
);

// -------------------- 历史分拆 ID 向后兼容导出（仅供旧记录与旧路由还原） --------------------

export const characterPortraitStyle: VectorGenerator<CharacterAvatarOptions> =
  createCharacterStyleFromSubStyle({
    subStyle: MODERN_COMMUTE_SUBSTYLE,
    registry: DEFAULT_CHARACTER_REGISTRY,
    titleOverride: 'Modern Urban (Portrait Alias)',
    defaultFramingOverride: 'portrait',
  });

export const characterFigureStyle: VectorGenerator<CharacterAvatarOptions> =
  createCharacterStyleFromSubStyle({
    subStyle: MODERN_COMMUTE_SUBSTYLE,
    registry: DEFAULT_CHARACTER_REGISTRY,
    titleOverride: 'Modern Urban (Figure Alias)',
    defaultFramingOverride: 'figure',
  });

export const chineseCharacterPortraitStyle: VectorGenerator<CharacterAvatarOptions> =
  createCharacterStyleFromSubStyle({
    subStyle: NEW_CHINESE_SUBSTYLE,
    registry: DEFAULT_CHARACTER_REGISTRY,
    titleOverride: 'Neo-Chinese (Portrait Alias)',
    defaultFramingOverride: 'portrait',
  });

export const chineseCharacterFigureStyle: VectorGenerator<CharacterAvatarOptions> =
  createCharacterStyleFromSubStyle({
    subStyle: NEW_CHINESE_SUBSTYLE,
    registry: DEFAULT_CHARACTER_REGISTRY,
    titleOverride: 'Neo-Chinese (Figure Alias)',
    defaultFramingOverride: 'figure',
  });

export const characterClaySketchStyle: VectorGenerator<CharacterAvatarOptions> =
  createCharacterStyleFromSubStyle({
    subStyle: MODERN_COMMUTE_SUBSTYLE,
    registry: DEFAULT_CHARACTER_REGISTRY,
    titleOverride: 'Modern Urban (Clay Alias)',
    defaultFramingOverride: 'figure',
    defaultRenderModesOverride: ['clayWhite'],
    defaultShowGuidesOverride: true,
  });

export const chineseCharacterClaySketchStyle: VectorGenerator<CharacterAvatarOptions> =
  createCharacterStyleFromSubStyle({
    subStyle: NEW_CHINESE_SUBSTYLE,
    registry: DEFAULT_CHARACTER_REGISTRY,
    titleOverride: 'Neo-Chinese (Clay Alias)',
    defaultFramingOverride: 'figure',
    defaultRenderModesOverride: ['clayWhite'],
    defaultShowGuidesOverride: true,
  });
