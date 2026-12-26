import {
  ALL_BODY_BUILDS,
  ALL_CHARACTER_POSES,
  ALL_HAND_GESTURES,
  STANDARD_CHARACTER_POSES,
  STANDARD_HAND_GESTURES,
  type AccessoryStyleId,
  type BodyBuildId,
  type BrowStyleId,
  type CategoryConfig,
  type CharacterProfileId,
  type CheekStyleId,
  type ClothingStyleId,
  type EyeStyleId,
  type FaceShapeId,
  type HairStyleId,
  type HandGestureId,
  type MouthStyleId,
  type NoseStyleId,
  type PoseId,
  type ShoeStyleId,
  type StyleCompatibilityRules,
  type StylePaletteConfig,
  type StyleVisualRules,
  type SubStyleConfig,
} from '@vectorkit/character-kit';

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

/**
 * 角色风格目录与配置投影模块
 * 职责边界：
 * - 加载并合并拆分存储的 JSON 分类、风格元信息、色板与兼容规则；
 * - 向外输出强类型索引与查询方法，不含任何 SVG 渲染函数或第三方依赖。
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
