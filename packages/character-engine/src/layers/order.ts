import type { AccessoryStyleId } from '../types';

/**
 * 角色 SVG 图层叠放与遮挡顺序标准契约（从底层到顶层）
 * 说明：集中定义层级语义，防止各渲染器散落硬编码遮挡顺序
 */
export const CHARACTER_LAYER_ORDER = [
  'hairBack',
  'legsSkin',
  'shoes',
  'neckBase',
  'trousersAndSkirt',
  'garmentBackArms',
  'garmentTorso',
  'garmentFrontArms',
  'bodyAccessory',
  'propGripOverlay',
  'headAccessoryBack',
  'ears',
  'faceBase',
  'cheek',
  'brows',
  'eyes',
  'nose',
  'mouth',
  'hairFront',
  'headAccessoryFront',
  'skeletonGuides',
] as const;

export type CharacterLayerId = (typeof CHARACTER_LAYER_ORDER)[number];

export const LAYER_Z_INDEX: Record<CharacterLayerId, number> = CHARACTER_LAYER_ORDER.reduce(
  (acc, layer, idx) => {
    acc[layer] = idx * 10;
    return acc;
  },
  {} as Record<CharacterLayerId, number>
);

/**
 * @deprecated 兼容回退用颈部挂饰集合：新资产应直接在 Manifest 的 `behavior.isNeckPendant` 中声明，无需修改此文件。
 */
export const NECK_PENDANT_IDS = new Set<AccessoryStyleId>(['camera', 'jadePendant']);

/**
 * @deprecated 兼容回退用手持器物集合：新资产应直接在 Manifest 的 `behavior.triggersHoldingPose` 中声明，无需修改此文件。
 */
export const HANDHELD_PROP_IDS = new Set<AccessoryStyleId>([
  'leatherTote',
  'bambooTote',
  'coffeeCup',
  'teaCup',
  'foldingFan',
  'scrollProp',
]);
