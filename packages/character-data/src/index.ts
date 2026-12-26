import type { Style } from '@dicebear/core';
import {
  ALL_BODY_BUILDS,
  ALL_CHARACTER_POSES,
  ALL_HAND_GESTURES,
  CharacterEngineRegistry,
  STANDARD_CHARACTER_POSES,
  STANDARD_HAND_GESTURES,
  createCharacterStyleFromSubStyle,
  type AccessoryStyleId,
  type BodyBuildId,
  type BrowStyleId,
  type CategoryConfig,
  type CharacterAvatarOptions,
  type CharacterProfileId,
  type CheekStyleId,
  type ClothingStyleId,
  type EyeStyleId,
  type FaceShapeId,
  type HairStyleId,
  type HandGestureId,
  type MouthStyleId,
  type NoseStyleId,
  type PartRendererBundle,
  type PoseId,
  type ShoeStyleId,
  type StyleCompatibilityRules,
  type StylePaletteConfig,
  type StyleVisualRules,
  type SubStyleConfig,
} from '@character-engine';

import chineseCategoryJson from '../categories/chinese.json';
import japaneseAnimeCategoryJson from '../categories/japanese-anime.json';
import natureIllustrationCategoryJson from '../categories/nature-illustration.json';
import urbanCategoryJson from '../categories/urban.json';

import modernCompatJson from '../styles/urban/modern-commute/compatibility.json';
import modernPaletteJson from '../styles/urban/modern-commute/palette.json';
import modernStyleJson from '../styles/urban/modern-commute/style.json';

import chineseCompatJson from '../styles/chinese/new-chinese/compatibility.json';
import chinesePaletteJson from '../styles/chinese/new-chinese/palette.json';
import chineseStyleJson from '../styles/chinese/new-chinese/style.json';

import moriCompatJson from '../styles/nature-illustration/mori-nature/compatibility.json';
import moriPaletteJson from '../styles/nature-illustration/mori-nature/palette.json';
import moriStyleJson from '../styles/nature-illustration/mori-nature/style.json';

import flatCompatJson from '../styles/nature-illustration/flat-illustration/compatibility.json';
import flatPaletteJson from '../styles/nature-illustration/flat-illustration/palette.json';
import flatStyleJson from '../styles/nature-illustration/flat-illustration/style.json';

import jpCompatJson from '../styles/japanese-anime/japanese-casual/compatibility.json';
import jpPaletteJson from '../styles/japanese-anime/japanese-casual/palette.json';
import jpStyleJson from '../styles/japanese-anime/japanese-casual/style.json';

import animeCompatJson from '../styles/japanese-anime/anime/compatibility.json';
import animePaletteJson from '../styles/japanese-anime/anime/palette.json';
import animeStyleJson from '../styles/japanese-anime/anime/style.json';

import y2kCompatJson from '../styles/urban/y2k-retro/compatibility.json';
import y2kPaletteJson from '../styles/urban/y2k-retro/palette.json';
import y2kStyleJson from '../styles/urban/y2k-retro/style.json';

import koreanCompatJson from '../styles/urban/korean-chic/compatibility.json';
import koreanPaletteJson from '../styles/urban/korean-chic/palette.json';
import koreanStyleJson from '../styles/urban/korean-chic/style.json';

import { BODY_ACCESSORY_RENDERERS } from '../assets/common/accessories/handheldProps';
import { HEADWEAR_AND_GLASSES_RENDERERS } from '../assets/common/accessories/headwearAndGlasses';
import { BROW_RENDERERS, EYE_RENDERERS } from '../assets/common/eyes';
import {
  CHEEK_RENDERERS,
  FACE_SHAPE_RENDERERS,
  MOUTH_RENDERERS,
  NOSE_RENDERERS,
  renderEars,
  renderNeckBase,
} from '../assets/common/face/base';
import { SHOE_SHAPE_RENDERERS, renderShoes } from '../assets/common/footwear';
import { ANIME_CLOTHING_GARMENTS } from '../assets/styles/anime/clothing';
import { ANIME_HAIR_RENDERERS } from '../assets/styles/anime/hair';
import { CHINESE_HAIR_ORNAMENT_RENDERERS } from '../assets/styles/chinese/accessories/hairOrnaments';
import { CHINESE_GARMENT_BUILDERS } from '../assets/styles/chinese/clothing';
import { CHINESE_HAIR_RENDERERS } from '../assets/styles/chinese/hair';
import { FLAT_CLOTHING_GARMENTS } from '../assets/styles/flat/clothing';
import { FLAT_HAIR_RENDERERS } from '../assets/styles/flat/hair';
import { JAPANESE_CLOTHING_GARMENTS } from '../assets/styles/japanese/clothing';
import { JAPANESE_HAIR_RENDERERS } from '../assets/styles/japanese/hair';
import { KOREAN_CLOTHING_GARMENTS } from '../assets/styles/korean/clothing';
import { KOREAN_HAIR_RENDERERS } from '../assets/styles/korean/hair';
import { MORI_CLOTHING_GARMENTS } from '../assets/styles/mori/clothing';
import { MORI_HAIR_RENDERERS } from '../assets/styles/mori/hair';
import { URBAN_GARMENT_BUILDERS } from '../assets/styles/urban/clothing';
import { URBAN_HAIR_RENDERERS } from '../assets/styles/urban/hair';
import { Y2K_CLOTHING_GARMENTS } from '../assets/styles/y2k/clothing';
import { Y2K_HAIR_RENDERERS } from '../assets/styles/y2k/hair';
import { CHARACTER_ASSET_MANIFEST } from '../manifests';

/**
 * @dicebear-atelier/character-data 数据驱动风格与矢量素材包
 * 架构边界：
 * - 一级分类（categories/*.json）：现代都市 / 中国风 / 日系与二次元 / 森系与扁平插画
 * - 二级具体风格（styles/<category>/<sub-style>/）：8 套完整商业化角色风格
 * - 素材资源清单与渲染器（manifests/ + assets/）：按共用部件与流派专属目录精细拆分
 */

export const CHARACTER_CATEGORIES: CategoryConfig[] = [
  urbanCategoryJson as CategoryConfig,
  chineseCategoryJson as CategoryConfig,
  japaneseAnimeCategoryJson as CategoryConfig,
  natureIllustrationCategoryJson as CategoryConfig,
].sort((a, b) => a.order - b.order);

function buildSubStyleConfig(
  styleJson: Record<string, unknown>,
  paletteJson: unknown,
  compatJson: unknown
): SubStyleConfig {
  return {
    ...(styleJson as Omit<SubStyleConfig, 'palette' | 'compatibility'>),
    profileId: styleJson.profileId as CharacterProfileId,
    visualRules: styleJson.visualRules as StyleVisualRules,
    palette: paletteJson as StylePaletteConfig,
    compatibility: compatJson as StyleCompatibilityRules,
  };
}

export const MODERN_COMMUTE_SUBSTYLE = buildSubStyleConfig(modernStyleJson, modernPaletteJson, modernCompatJson);
export const NEW_CHINESE_SUBSTYLE = buildSubStyleConfig(chineseStyleJson, chinesePaletteJson, chineseCompatJson);
export const MORI_NATURE_SUBSTYLE = buildSubStyleConfig(moriStyleJson, moriPaletteJson, moriCompatJson);
export const JAPANESE_CASUAL_SUBSTYLE = buildSubStyleConfig(jpStyleJson, jpPaletteJson, jpCompatJson);
export const ANIME_SUBSTYLE = buildSubStyleConfig(animeStyleJson, animePaletteJson, animeCompatJson);
export const Y2K_RETRO_SUBSTYLE = buildSubStyleConfig(y2kStyleJson, y2kPaletteJson, y2kCompatJson);
export const FLAT_ILLUSTRATION_SUBSTYLE = buildSubStyleConfig(flatStyleJson, flatPaletteJson, flatCompatJson);
export const KOREAN_CHIC_SUBSTYLE = buildSubStyleConfig(koreanStyleJson, koreanPaletteJson, koreanCompatJson);

/** 二级具体风格总表（唯一数据源：共 8 套商用风格） */
export const CHARACTER_SUB_STYLES: SubStyleConfig[] = [
  MODERN_COMMUTE_SUBSTYLE,
  NEW_CHINESE_SUBSTYLE,
  MORI_NATURE_SUBSTYLE,
  JAPANESE_CASUAL_SUBSTYLE,
  ANIME_SUBSTYLE,
  KOREAN_CHIC_SUBSTYLE,
  Y2K_RETRO_SUBSTYLE,
  FLAT_ILLUSTRATION_SUBSTYLE,
];

export const CHARACTER_SUB_STYLE_MAP: Record<string, SubStyleConfig> = Object.fromEntries(
  CHARACTER_SUB_STYLES.map((item) => [item.id, item])
);

export function getSubStylesForCategory(categoryId: string): SubStyleConfig[] {
  return CHARACTER_SUB_STYLES.filter((sub) => sub.categoryId === categoryId);
}

/** 汇总所有可复用部位矢量渲染函数，注入核心引擎注册中心 */
export const CHARACTER_PART_RENDERERS: PartRendererBundle = {
  neck: renderNeckBase,
  ears: renderEars,
  faces: FACE_SHAPE_RENDERERS,
  cheeks: CHEEK_RENDERERS,
  eyes: EYE_RENDERERS,
  brows: BROW_RENDERERS,
  noses: NOSE_RENDERERS,
  mouths: MOUTH_RENDERERS,
  hairs: {
    ...URBAN_HAIR_RENDERERS,
    ...CHINESE_HAIR_RENDERERS,
    ...MORI_HAIR_RENDERERS,
    ...JAPANESE_HAIR_RENDERERS,
    ...ANIME_HAIR_RENDERERS,
    ...Y2K_HAIR_RENDERERS,
    ...FLAT_HAIR_RENDERERS,
    ...KOREAN_HAIR_RENDERERS,
  },
  clothings: {
    ...URBAN_GARMENT_BUILDERS,
    ...CHINESE_GARMENT_BUILDERS,
    ...MORI_CLOTHING_GARMENTS,
    ...JAPANESE_CLOTHING_GARMENTS,
    ...ANIME_CLOTHING_GARMENTS,
    ...Y2K_CLOTHING_GARMENTS,
    ...FLAT_CLOTHING_GARMENTS,
    ...KOREAN_CLOTHING_GARMENTS,
  },
  shoes: SHOE_SHAPE_RENDERERS,
  shoesPositioner: renderShoes,
  hairOrnaments: CHINESE_HAIR_ORNAMENT_RENDERERS,
  headwearAndGlasses: HEADWEAR_AND_GLASSES_RENDERERS,
  bodyAccessories: BODY_ACCESSORY_RENDERERS,
};

export function createDefaultCharacterRegistry(): CharacterEngineRegistry {
  return new CharacterEngineRegistry({
    categories: CHARACTER_CATEGORIES,
    subStyles: CHARACTER_SUB_STYLES,
    manifest: CHARACTER_ASSET_MANIFEST,
    renderers: CHARACTER_PART_RENDERERS,
  });
}

/** 默认角色引擎注册中心实例 */
export const DEFAULT_CHARACTER_REGISTRY = createDefaultCharacterRegistry();

export { CHARACTER_ASSET_MANIFEST, getAssetLabelMap, getManifestEntry } from '../manifests';

// ==================== 面向工作台与插件适配器的兼容投影结构 ====================

export interface CharacterGenreMeta {
  id: CharacterProfileId;
  categoryId: string;
  styleId: string;
  label: string;
  englishLabel: string;
  shortDesc: string;
}

export interface CharacterProfileConfig {
  id: CharacterProfileId;
  subStyleId: string;
  categoryId: string;
  bodyTypes: BodyBuildId[];
  poses: PoseId[];
  handGestures: HandGestureId[];
  faces: FaceShapeId[];
  hairs: HairStyleId[];
  eyes: EyeStyleId[];
  brows: BrowStyleId[];
  noses: NoseStyleId[];
  mouths: MouthStyleId[];
  cheeks: CheekStyleId[];
  clothings: ClothingStyleId[];
  shoes: ShoeStyleId[];
  accessories: AccessoryStyleId[];
  skinColors: string[];
  hairColors: string[];
  clothingColors: string[];
  shoeColors: string[];
  glassesColors: string[];
  accessoryColors: string[];
  inkColors: string[];
}

function projectSubStyleToProfile(sub: SubStyleConfig): CharacterProfileConfig {
  return {
    id: sub.profileId,
    subStyleId: sub.id,
    categoryId: sub.categoryId,
    bodyTypes: sub.visualRules.bodyTypes,
    poses: sub.visualRules.poses,
    handGestures: sub.visualRules.handGestures,
    faces: sub.compatibility.faces,
    hairs: sub.compatibility.hairs,
    eyes: sub.compatibility.eyes,
    brows: sub.compatibility.brows,
    noses: sub.compatibility.noses,
    mouths: sub.compatibility.mouths,
    cheeks: sub.compatibility.cheeks,
    clothings: sub.compatibility.clothings,
    shoes: sub.compatibility.shoes,
    accessories: sub.compatibility.accessories,
    skinColors: sub.palette.skinColors,
    hairColors: sub.palette.hairColors,
    clothingColors: sub.palette.clothingColors,
    shoeColors: sub.palette.shoeColors,
    glassesColors: sub.palette.glassesColors,
    accessoryColors: sub.palette.accessoryColors,
    inkColors: sub.palette.inkColors,
  };
}

export const CHARACTER_GENRE_LIST: CharacterGenreMeta[] = CHARACTER_SUB_STYLES.map((sub) => ({
  id: sub.profileId,
  categoryId: sub.categoryId,
  styleId: sub.id,
  label: sub.name,
  englishLabel: sub.englishName,
  shortDesc: sub.shortDesc,
}));

/** 动态由 CHARACTER_SUB_STYLES 投影生成多风格档案索引（新增风格自动生效） */
export const CHARACTER_PROFILES: Record<CharacterProfileId, CharacterProfileConfig> =
  Object.fromEntries(
    CHARACTER_SUB_STYLES.map((sub) => [sub.profileId, projectSubStyleToProfile(sub)])
  ) as Record<CharacterProfileId, CharacterProfileConfig>;

export const ALL_CHARACTER_HAIRS: HairStyleId[] = Array.from(
  new Set(CHARACTER_SUB_STYLES.flatMap((s) => s.compatibility.hairs))
);

export const ALL_CHARACTER_CLOTHINGS: ClothingStyleId[] = Array.from(
  new Set(CHARACTER_SUB_STYLES.flatMap((s) => s.compatibility.clothings))
);

export const ALL_CHARACTER_SHOES: ShoeStyleId[] = Array.from(
  new Set(CHARACTER_SUB_STYLES.flatMap((s) => s.compatibility.shoes))
);

export const ALL_CHARACTER_ACCESSORIES: AccessoryStyleId[] = Array.from(
  new Set(CHARACTER_SUB_STYLES.flatMap((s) => s.compatibility.accessories))
);

export {
  ALL_BODY_BUILDS,
  ALL_CHARACTER_POSES,
  ALL_HAND_GESTURES,
  STANDARD_CHARACTER_POSES,
  STANDARD_HAND_GESTURES,
};

// ==================== DiceBear 兼容 Style 实例生成（风格优先 + 历史别名） ====================

export const characterModernStyle: Style<CharacterAvatarOptions> = createCharacterStyleFromSubStyle({
  subStyle: MODERN_COMMUTE_SUBSTYLE,
  registry: DEFAULT_CHARACTER_REGISTRY,
  titleOverride: 'DiceBear Atelier Character — 都市通勤',
});

export const characterChineseStyle: Style<CharacterAvatarOptions> = createCharacterStyleFromSubStyle({
  subStyle: NEW_CHINESE_SUBSTYLE,
  registry: DEFAULT_CHARACTER_REGISTRY,
  titleOverride: 'DiceBear Atelier Character — 东方新中式',
});

export const characterMoriStyle: Style<CharacterAvatarOptions> = createCharacterStyleFromSubStyle({
  subStyle: MORI_NATURE_SUBSTYLE,
  registry: DEFAULT_CHARACTER_REGISTRY,
  titleOverride: 'DiceBear Atelier Character — 森系自然',
});

export const characterJapaneseCasualStyle: Style<CharacterAvatarOptions> = createCharacterStyleFromSubStyle({
  subStyle: JAPANESE_CASUAL_SUBSTYLE,
  registry: DEFAULT_CHARACTER_REGISTRY,
  titleOverride: 'DiceBear Atelier Character — 日系清新',
});

export const characterAnimeStyle: Style<CharacterAvatarOptions> = createCharacterStyleFromSubStyle({
  subStyle: ANIME_SUBSTYLE,
  registry: DEFAULT_CHARACTER_REGISTRY,
  titleOverride: 'DiceBear Atelier Character — 二次元',
});

export const characterY2kStyle: Style<CharacterAvatarOptions> = createCharacterStyleFromSubStyle({
  subStyle: Y2K_RETRO_SUBSTYLE,
  registry: DEFAULT_CHARACTER_REGISTRY,
  titleOverride: 'DiceBear Atelier Character — Y2K 千禧风',
});

export const characterFlatStyle: Style<CharacterAvatarOptions> = createCharacterStyleFromSubStyle({
  subStyle: FLAT_ILLUSTRATION_SUBSTYLE,
  registry: DEFAULT_CHARACTER_REGISTRY,
  titleOverride: 'DiceBear Atelier Character — 扁平插画',
});

export const characterKoreanChicStyle: Style<CharacterAvatarOptions> = createCharacterStyleFromSubStyle({
  subStyle: KOREAN_CHIC_SUBSTYLE,
  registry: DEFAULT_CHARACTER_REGISTRY,
  titleOverride: 'DiceBear Atelier Character — 韩系时尚',
});

const SUB_STYLE_EXPORTS_MAP: Record<string, Style<CharacterAvatarOptions>> = {
  characterModern: characterModernStyle,
  characterChinese: characterChineseStyle,
  characterMori: characterMoriStyle,
  characterJapaneseCasual: characterJapaneseCasualStyle,
  characterAnime: characterAnimeStyle,
  characterY2k: characterY2kStyle,
  characterFlat: characterFlatStyle,
  characterKoreanChic: characterKoreanChicStyle,
};

/** 按二级风格 ID 获取对应运行时 Style 实例 */
export const CHARACTER_STYLE_EXPORTS: Record<
  string,
  { style: Style<CharacterAvatarOptions>; varName: string }
> = Object.fromEntries(
  CHARACTER_SUB_STYLES.map((sub) => [
    sub.id,
    {
      style: SUB_STYLE_EXPORTS_MAP[sub.id] ?? createCharacterStyleFromSubStyle({
        subStyle: sub,
        registry: DEFAULT_CHARACTER_REGISTRY,
      }),
      varName: `${sub.id}Style`,
    },
  ])
);

// -------------------- 历史分拆 ID 向后兼容导出（仅供旧藏品与旧路由还原） --------------------

export const characterPortraitStyle: Style<CharacterAvatarOptions> = createCharacterStyleFromSubStyle({
  subStyle: MODERN_COMMUTE_SUBSTYLE,
  registry: DEFAULT_CHARACTER_REGISTRY,
  titleOverride: 'Modern Urban (Portrait Alias)',
  defaultFramingOverride: 'portrait',
});

export const characterFigureStyle: Style<CharacterAvatarOptions> = createCharacterStyleFromSubStyle({
  subStyle: MODERN_COMMUTE_SUBSTYLE,
  registry: DEFAULT_CHARACTER_REGISTRY,
  titleOverride: 'Modern Urban (Figure Alias)',
  defaultFramingOverride: 'figure',
});

export const chineseCharacterPortraitStyle: Style<CharacterAvatarOptions> = createCharacterStyleFromSubStyle({
  subStyle: NEW_CHINESE_SUBSTYLE,
  registry: DEFAULT_CHARACTER_REGISTRY,
  titleOverride: 'Neo-Chinese (Portrait Alias)',
  defaultFramingOverride: 'portrait',
});

export const chineseCharacterFigureStyle: Style<CharacterAvatarOptions> = createCharacterStyleFromSubStyle({
  subStyle: NEW_CHINESE_SUBSTYLE,
  registry: DEFAULT_CHARACTER_REGISTRY,
  titleOverride: 'Neo-Chinese (Figure Alias)',
  defaultFramingOverride: 'figure',
});

export const characterClaySketchStyle: Style<CharacterAvatarOptions> = createCharacterStyleFromSubStyle({
  subStyle: MODERN_COMMUTE_SUBSTYLE,
  registry: DEFAULT_CHARACTER_REGISTRY,
  titleOverride: 'Modern Urban (Clay Alias)',
  defaultFramingOverride: 'figure',
  defaultRenderModesOverride: ['clayWhite'],
  defaultShowGuidesOverride: true,
});

export const chineseCharacterClaySketchStyle: Style<CharacterAvatarOptions> = createCharacterStyleFromSubStyle({
  subStyle: NEW_CHINESE_SUBSTYLE,
  registry: DEFAULT_CHARACTER_REGISTRY,
  titleOverride: 'Neo-Chinese (Clay Alias)',
  defaultFramingOverride: 'figure',
  defaultRenderModesOverride: ['clayWhite'],
  defaultShowGuidesOverride: true,
});
