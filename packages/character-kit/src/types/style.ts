/**
 * 角色风格与配置领域类型契约
 * 分层边界：
 * - Category（一级风格分类）：高层题材分组导航（对应 categories/*.json）
 * - SubStyle（二级具体风格）：视觉规则、调色板与素材兼容规则（对应 styles/<cat>/<sub>/*.json）
 */

import type {
  AccessoryStyleId,
  AssetSlotId,
  BrowStyleId,
  CheekStyleId,
  ClothingStyleId,
  EyeStyleId,
  FaceShapeId,
  HairStyleId,
  MouthStyleId,
  NoseStyleId,
  ShoeStyleId,
} from './assets';
import type { CharacterAvatarOptions } from './render';
import type { BodyBuildId, HandGestureId, PoseId } from './rig';

export type RenderMode = 'characterColor' | 'clayWhite' | 'lineSketch';

/** 矢量描边模式：标准墨线 / 柔和细线（二次元/韩系） / 无描边纯色块（扁平插画） */
export type OutlineMode = 'ink' | 'soft' | 'none';

export type EarStyleId = 'human' | 'elf';

export type CharacterFramingId = 'portrait' | 'figure';

export type CharacterProfileId =
  | 'global'
  | 'eastAsian'
  | 'mori'
  | 'japaneseCasual'
  | 'anime'
  | 'y2k'
  | 'flat'
  | 'koreanChic'
  | (string & {});

export interface CharacterCameraSpec {
  id: CharacterFramingId;
  label: string;
  viewBox: string;
  aspectDimensionsLabel: string;
}

/** 一级风格分类配置（用于浏览筛选与分组导航，对应 categories/*.json） */
export interface CategoryConfig {
  id: string;
  name: string;
  englishName: string;
  description: string;
  order: number;
  subStyleIds: string[];
}

/** 二级具体风格视觉与骨骼规则（对应 styles/<cat>/<sub>/style.json） */
export interface StyleVisualRules {
  defaultFraming: CharacterFramingId;
  defaultRenderModes: RenderMode[];
  defaultShowGuides: boolean;
  headScale: number;
  /** 矢量描边风格：标准墨线 / 柔和细线 / 扁平无描边纯色块 */
  outlineMode?: OutlineMode;
  /** 描边粗细比例系数（默认 1.0；二次元/韩系约 0.84~0.92，扁平为 0） */
  strokeScale?: number;
  /** 默认耳部形态（如森系支持精灵尖耳 elf） */
  earStyle?: EarStyleId;
  bodyTypes: BodyBuildId[];
  poses: PoseId[];
  handGestures: HandGestureId[];
}

/** 二级具体风格默认调色板（对应 styles/<cat>/<sub>/palette.json） */
export interface StylePaletteConfig {
  skinColors: string[];
  hairColors: string[];
  clothingColors: string[];
  shoeColors: string[];
  glassesColors: string[];
  accessoryColors: string[];
  inkColors: string[];
}

/** 部位互斥或推荐搭配规则 */
export interface CompatibilityPairRule {
  sourceSlot: AssetSlotId;
  sourceId: string;
  targetSlot: AssetSlotId;
  targetIds: string[];
  reason?: string;
}

/** 二级具体风格素材兼容规则（对应 styles/<cat>/<sub>/compatibility.json） */
export interface StyleCompatibilityRules {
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
  incompatiblePairs?: CompatibilityPairRule[];
  recommendedPairs?: CompatibilityPairRule[];
}

/** 二级具体风格完整数据契约 */
export interface SubStyleConfig {
  id: string;
  categoryId: string;
  profileId: CharacterProfileId;
  name: string;
  englishName: string;
  shortDesc: string;
  artDirection: string;
  curatorialNote: string;
  featuredBackground: string;
  recommendedSeeds: string[];
  /** 可选：用于风格卡片展示的规范化默认预览参数 */
  previewTraits?: Partial<CharacterAvatarOptions>;
  visualRules: StyleVisualRules;
  palette: StylePaletteConfig;
  compatibility: StyleCompatibilityRules;
}
