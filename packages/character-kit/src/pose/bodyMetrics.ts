import { clamp } from '../geometry/math';
import type { BodyBuildId, BodyMetrics, HandGestureId, PoseId } from '../types';

/**
 * 标准自然角色姿态池（4 套核心编辑姿态）
 * 设计考量：去除高举过头或遮挡领口的复杂夸张动作，保证同一角色在半身与全身滚动切换时肩臂端正自然。
 */
export const STANDARD_CHARACTER_POSES: PoseId[] = [
  'standingCalm',
  'walkingStride',
  'pocketRelaxed',
  'handOnHip',
];

export const ALL_CHARACTER_POSES: PoseId[] = STANDARD_CHARACTER_POSES;

export const ALL_BODY_BUILDS: BodyBuildId[] = [
  'slender',
  'hourglass',
  'balanced',
  'broad',
  'relaxed',
];

/** 标准手部自然状态语义 */
export const STANDARD_HAND_GESTURES: HandGestureId[] = ['auto', 'relaxed', 'holding'];
export const ALL_HAND_GESTURES: HandGestureId[] = STANDARD_HAND_GESTURES;

const BODY_BUILD_PRESETS: Record<BodyBuildId, Omit<BodyMetrics, 'build'>> = {
  slender: {
    shoulderHalf: 31.5,
    waistHalf: 24.5,
    hipHalf: 29.0,
    limbScale: 0.9,
    neckScale: 0.92,
  },
  balanced: {
    shoulderHalf: 37.0,
    waistHalf: 30.5,
    hipHalf: 35.0,
    limbScale: 1.0,
    neckScale: 1.0,
  },
  hourglass: {
    shoulderHalf: 34.5,
    waistHalf: 25.0,
    hipHalf: 37.5,
    limbScale: 0.96,
    neckScale: 0.95,
  },
  broad: {
    shoulderHalf: 44.0,
    waistHalf: 35.0,
    hipHalf: 36.5,
    limbScale: 1.12,
    neckScale: 1.08,
  },
  relaxed: {
    shoulderHalf: 41.5,
    waistHalf: 38.5,
    hipHalf: 41.5,
    limbScale: 1.16,
    neckScale: 1.06,
  },
};

/** 根据体型预设与微调百分比计算躯干及四肢比例参数 */
export function resolveBodyMetrics(
  bodyType: BodyBuildId = 'balanced',
  bodyScale = 0
): BodyMetrics {
  const preset = BODY_BUILD_PRESETS[bodyType] ?? BODY_BUILD_PRESETS.balanced;
  const widthFactor = 1 + clamp(bodyScale, -15, 15) / 100;
  return {
    build: bodyType,
    shoulderHalf: Number((preset.shoulderHalf * widthFactor).toFixed(2)),
    waistHalf: Number((preset.waistHalf * widthFactor).toFixed(2)),
    hipHalf: Number((preset.hipHalf * widthFactor).toFixed(2)),
    limbScale: Number(
      clamp(preset.limbScale * (0.5 + 0.5 * widthFactor), 0.78, 1.32).toFixed(3)
    ),
    neckScale: Number(
      clamp(preset.neckScale * (0.65 + 0.35 * widthFactor), 0.85, 1.18).toFixed(3)
    ),
  };
}
