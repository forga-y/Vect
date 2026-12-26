/**
 * 渲染调色板、服饰蓝图、输入参数与校验结果契约
 * 设计说明：
 * - `EngineRenderResult.defs` 支持把裁切蒙版 / 渐变统一提升到顶层 <defs>；
 * - 纸娃娃挂点渲染器与堆积木/蒙皮服饰蓝图均可共存于同一合成管线。
 */

import type { SvgDefsRegistry } from '@vectorkit/vector-core';
import type {
  AccessoryStyleId,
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
import type { BodyBuildId, BodyMetrics, HandGestureId, PoseId, PoseRig } from './rig';
import type { CharacterFramingId, EarStyleId, OutlineMode, RenderMode } from './style';

export interface CharacterPalette {
  mode: RenderMode;
  outlineMode: OutlineMode;
  strokeScale: number;
  ink: string;
  secondaryInk: string;
  skin: string;
  skinShadow: string;
  hair: string;
  hairHighlight: string;
  clothingPrimary: string;
  clothingSecondary: string;
  shoe: string;
  accessory: string;
  glasses: string;
  strokeWidth: number;
  detailStrokeWidth: number;
}

export interface HairLayerRenderer {
  renderBack?: (palette: CharacterPalette) => string;
  renderFront: (palette: CharacterPalette) => string;
}

export interface LayeredHeadAccessoryRenderer {
  renderBack?: (palette: CharacterPalette) => string;
  renderFront?: (palette: CharacterPalette) => string;
}

export type SimpleSvgPartRenderer = (
  palette: CharacterPalette,
  defs?: SvgDefsRegistry
) => string;

export type BodyAccessoryRenderer = (rig: PoseRig, palette: CharacterPalette) => string;

export type TorsoCut =
  | 'fitted'
  | 'crop'
  | 'coat'
  | 'dress'
  | 'mandarin'
  | 'mandarinCoat'
  | 'hanfuRobe';

export type TrouserRise = 'regular' | 'lowRise' | 'wideLeg';

export interface GarmentBlueprint {
  cut: TorsoCut;
  shortSleeve?: boolean;
  hasTrousers: boolean;
  trouserRise?: TrouserRise;
  torsoFill: string;
  sleeveFill: string;
  trouserFill: string;
  coatBottom?: number;
  collarOverlay?: string;
  skirtOverlay?: (rig: PoseRig, palette: CharacterPalette) => string;
  beltOverlay?: (rig: PoseRig, palette: CharacterPalette) => string;
  details: string;
}

export type GarmentBuilder = (
  palette: CharacterPalette,
  isPortraitBust: boolean,
  metrics: BodyMetrics
) => GarmentBlueprint;

/** 角色 SVG 合成输入（与具体 UI 或路由框架无关） */
export interface CharacterAvatarOptions {
  framing?: CharacterFramingId[];
  renderMode?: RenderMode[];
  bodyType?: BodyBuildId[];
  bodyScale?: number;
  pose?: PoseId[];
  handGesture?: HandGestureId[];
  spineLean?: number;
  armSpread?: number;
  earStyle?: EarStyleId[];
  face?: FaceShapeId[];
  hair?: HairStyleId[];
  eyes?: EyeStyleId[];
  brows?: BrowStyleId[];
  nose?: NoseStyleId[];
  mouth?: MouthStyleId[];
  cheek?: CheekStyleId[];
  clothing?: ClothingStyleId[];
  shoes?: ShoeStyleId[];
  accessories?: AccessoryStyleId[];
  accessoriesProbability?: number;
  headTilt?: number;
  showGuides?: boolean;
  skinColor?: string[];
  hairColor?: string[];
  clothingColor?: string[];
  shoeColor?: string[];
  glassesColor?: string[];
  accessoryColor?: string[];
  inkColor?: string[];
}

export interface CharacterResolvedTraits {
  framing: CharacterFramingId;
  renderMode: RenderMode;
  outlineMode?: OutlineMode;
  strokeScale?: number;
  earStyle?: EarStyleId;
  bodyType: BodyBuildId;
  bodyScale: number;
  pose: PoseId;
  handGesture: HandGestureId;
  spineLean: number;
  armSpread: number;
  headTilt: number;
  showGuides: boolean;
  face: FaceShapeId;
  hair: HairStyleId;
  eyes: EyeStyleId;
  brows: BrowStyleId;
  nose: NoseStyleId;
  mouth: MouthStyleId;
  cheek: CheekStyleId;
  clothing: ClothingStyleId;
  shoes: ShoeStyleId;
  accessory: AccessoryStyleId;
  skinColor: string;
  hairColor: string;
  clothingColor: string;
  shoeColor: string;
  glassesColor: string;
  accessoryColor: string;
  inkColor: string;
}

export interface EngineRenderResult {
  viewBox: string;
  /** 矢量主体标记（不包含外层 <svg> 与内联 <defs>） */
  body: string;
  /** 提升至顶层 <defs> 的共享定义（渐变、裁切蒙版、滤镜） */
  defs?: string;
  rig: PoseRig;
  palette: CharacterPalette;
  extra: Record<string, string>;
}

export interface ValidationIssue {
  level: 'error' | 'warning';
  code: string;
  target: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}
