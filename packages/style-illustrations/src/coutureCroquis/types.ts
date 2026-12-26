import type { SvgDefsRegistry } from '@vectorkit/vector-core';
import type { CoutureDefsIds } from './assets/patterns/defs';

/**
 * 数据驱动时装插画协议类型（对齐 docs/svg-asset-binding-and-rig-architecture.md）
 * 核心原则：engine.ts 只认以下协议与 JSON manifest，不写死任何具体服装 ID 或拼接分支。
 */

export type CouturePoseId = 'contrapposto' | 'serenePoise' | 'gracefulHold';

export type CoutureOutfitSetId =
  | 'cloudCapeMamian'
  | 'azureFurPleat'
  | 'scallopMermaid'
  | 'mossVelvetFeather';

export type CoutureColorwayId =
  | 'inkGold'
  | 'azureIvory'
  | 'noirIce'
  | 'mossBlush'
  | 'cinnabarMist'
  | 'jadeMist';

export type CoutureHeadwearId =
  | 'wideBrimHat'
  | 'waveBob'
  | 'sideUpdo'
  | 'bobGinger'
  | 'hairpinChignon'
  | 'pearlHeadband';

export type CouturePropId = 'none' | 'foldingFan' | 'silkClutch' | 'inkParasol';

export type CoutureShoeId =
  | 'stilettoPump'
  | 'maryJaneBlock'
  | 'silkEmbroideredFlat'
  | 'ankleBoot'
  | 'strappySandal';

export interface CouturePoint {
  x: number;
  y: number;
}

export interface CouturePoseRig {
  label: string;
  cx: number;
  sway: number;
  handModeL?: 'relaxed' | 'hold';
  handModeR?: 'relaxed' | 'hold';
  headCx: number;
  headCy: number;
  headRx: number;
  headRy: number;
  headTiltDeg: number;
  neckTop: CouturePoint;
  neckBase: CouturePoint;
  shoulderL: CouturePoint;
  shoulderR: CouturePoint;
  bustL: CouturePoint;
  bustR: CouturePoint;
  waistL: CouturePoint;
  waistR: CouturePoint;
  hipL: CouturePoint;
  hipR: CouturePoint;
  elbowL: CouturePoint;
  wristL: CouturePoint;
  elbowR: CouturePoint;
  wristR: CouturePoint;
  kneeL: CouturePoint;
  kneeR: CouturePoint;
  ankleL: CouturePoint;
  ankleR: CouturePoint;
  footL: CouturePoint;
  footR: CouturePoint;
  hemY: number;
}

export interface CoutureRigSpec {
  id: string;
  name: string;
  viewBox: { width: number; height: number };
  poses: Record<CouturePoseId, CouturePoseRig>;
}

export type CoutureBodyZone = 'shoulders' | 'upperArms' | 'upperThighs';

export interface OutfitManifestEntry {
  id: CoutureOutfitSetId;
  name: string;
  renderType: 'posed-svg';
  allowedPoses: CouturePoseId[];
  defaultColorway: CoutureColorwayId;
  defaultHeadwear: CoutureHeadwearId;
  compatibleHeadwear: CoutureHeadwearId[];
  defaultShoe: CoutureShoeId;
  compatibleShoes: CoutureShoeId[];
  coversSlots: string[];
  occludesBody?: CoutureBodyZone[];
  occupiedZones?: string[];
  allowProps: CouturePropId[];
  rightHandVisible: boolean;
  leftHandVisible: boolean;
}

export interface HeadwearManifestEntry {
  id: CoutureHeadwearId;
  name: string;
  renderType: 'socket-template';
  anchor: 'head';
  requiresClearZones?: string[];
}

export interface ShoeManifestEntry {
  id: CoutureShoeId;
  name: string;
  renderType: 'socket-template';
  anchor: 'ankleLR';
}

export interface PropManifestEntry {
  id: CouturePropId;
  name: string;
  renderType: 'socket-template';
  anchor: 'none' | 'wristR' | 'wristL';
  requiresHand: 'right' | 'left' | null;
  allowedPoses: CouturePoseId[];
  requiresClearZones?: string[];
}

export interface CoutureManifest {
  rigId: string;
  styleId: string;
  outfitSets: OutfitManifestEntry[];
  headwear: HeadwearManifestEntry[];
  shoes: ShoeManifestEntry[];
  props: PropManifestEntry[];
}

export interface CoutureColorway {
  id: CoutureColorwayId;
  label: string;
  paperStops: [string, string, string];
  washTint: string;
  ink: string;
  skin: string;
  hair: string;
  accent: string;
  gold: string;
  primaryStops: [string, string, string];
  secondaryStops: [string, string, string];
  bodiceStops: [string, string, string];
  accentStops: [string, string, string];
  plaidStripe: string;
  blossomTone: string;
  furBase: string;
  furShadow: string;
  featherStops: [string, string, string];
  shoe: string;
}

export type CoutureViewMode = 'full' | 'mannequin' | 'outfit';

export type CouturePreviewSlot = 'outfitSet' | 'pose' | 'headwear' | 'shoes' | 'prop';

export interface CoutureCroquisOptions {
  outfitSet?: CoutureOutfitSetId[];
  pose?: CouturePoseId[];
  colorway?: CoutureColorwayId[];
  headwear?: CoutureHeadwearId[];
  shoes?: CoutureShoeId[];
  prop?: CouturePropId[];
  viewMode?: CoutureViewMode[];
  showRigJoints?: boolean;
  inkWeight?: number;
  grainOpacity?: number;
  handDrawnInk?: boolean;
  showWatercolorWash?: boolean;
  showCroquisLines?: boolean;
  /** 内部微缩预览槽位：由引擎聚焦裁切渲染单个部件，不暴露于参数表单 */
  previewSlot?: CouturePreviewSlot;
}

export interface OutfitRenderContext {
  rig: CouturePoseRig;
  palette: CoutureColorway;
  defs: SvgDefsRegistry;
  ids: CoutureDefsIds;
  inkWidth: number;
  fineWidth: number;
}

export interface LayeredSvgOutput {
  /** 置于白模素体后方的图层（如长拖尾、扇贝折纸大领、后垂披帛） */
  back: string;
  /** 覆盖在无缝白模素体之上的主服装图层（领+袖+衣身+裙摆一体精裁） */
  front: string;
}

export type PosedOutfitRenderer = (ctx: OutfitRenderContext) => LayeredSvgOutput;
