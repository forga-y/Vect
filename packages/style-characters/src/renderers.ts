import {
  CharacterEngineRegistry,
  type PartRendererBundle,
} from '@vectorkit/character-kit';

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
import { CHARACTER_CATEGORIES, CHARACTER_SUB_STYLES } from './catalog';

/**
 * 角色部件渲染器聚合与默认注册中心工厂
 * 职责边界：
 * - 将共用部件与各流派 SVG 绘制函数汇总注入 @vectorkit/character-kit 注册表；
 * - 零第三方库依赖，不包含风格导出包装或 UI 逻辑。
 */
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

/** 创建内置全量角色引擎注册表实例 */
export function createDefaultCharacterRegistry(): CharacterEngineRegistry {
  return new CharacterEngineRegistry({
    categories: CHARACTER_CATEGORIES,
    subStyles: CHARACTER_SUB_STYLES,
    manifest: CHARACTER_ASSET_MANIFEST,
    renderers: CHARACTER_PART_RENDERERS,
  });
}

/** 默认角色引擎注册中心单例 */
export const DEFAULT_CHARACTER_REGISTRY = createDefaultCharacterRegistry();
