import { clamp, forearmAngleDeg, lerpPoint, limbEnd, rotateAround } from '../geometry/math';
import type {
  BodyBuildId,
  HandGestureId,
  Point2D,
  PoseId,
  PosePresetSpec,
  PoseRig,
  ResolvedHandGesture,
} from '../types';
import { resolveBodyMetrics } from './bodyMetrics';
import { renderArticulatedHand } from './hands';
import { solveLegIK } from './legIk';
import { getPosePresetSpec } from './posePresets';

export {
  ALL_BODY_BUILDS,
  ALL_CHARACTER_POSES,
  ALL_HAND_GESTURES,
  STANDARD_CHARACTER_POSES,
  STANDARD_HAND_GESTURES,
  resolveBodyMetrics,
} from './bodyMetrics';
export {
  buildForearmStrokePath,
  buildSmoothLimbPath,
  renderArticulatedLimb,
  renderCleanOutlinedPath,
  renderExposedWristAndHand,
  renderSeamlessSkinLimbWithHand,
} from './limbPaths';
export {
  renderHandsOnly,
  renderLegsSkin,
  renderSingleArmSkin,
  renderSkeletonGuides,
} from './rigSkinning';
export { renderArticulatedHand };

/**
 * 计算角色全身骨骼运动学结果（统一用于半身特写与全身立绘）
 * 注：完全由声明式 PosePresetSpec 驱动，不在解算器内硬编码具体姿态分支。
 */
export function getPoseRig(
  pose: PoseId,
  params?: {
    bodyType?: BodyBuildId;
    bodyScale?: number;
    spineLean?: number;
    headTilt?: number;
    armSpread?: number;
    handGesture?: HandGestureId;
    hasHandheldProp?: boolean;
    /** 可选：由 Registry 注入自定义姿态规格覆盖全局预设 */
    poseSpec?: PosePresetSpec;
  }
): PoseRig {
  const spec = params?.poseSpec ?? getPosePresetSpec(pose);
  const metrics = resolveBodyMetrics(params?.bodyType ?? 'balanced', params?.bodyScale ?? 0);
  const spineLean = spec.baseSpineLean + (params?.spineLean ?? 0);
  const headTilt = params?.headTilt ?? 0;
  const armSpread = params?.armSpread ?? 0;

  const pelvisCenter: Point2D = {
    x: 100 + spec.pelvisShiftX,
    y: 250,
  };

  const waistCenter = rotateAround({ x: pelvisCenter.x, y: 216 }, pelvisCenter, spineLean);
  const chestCenter = rotateAround({ x: pelvisCenter.x, y: 153 }, pelvisCenter, spineLean);
  const neckBase = rotateAround({ x: pelvisCenter.x, y: 141 }, pelvisCenter, spineLean);
  const neckTop = rotateAround({ x: pelvisCenter.x, y: 121 }, pelvisCenter, spineLean);

  const headOffset: Point2D = {
    x: neckTop.x - 100,
    y: neckTop.y - 120,
  };
  const headRotation = spineLean * 0.75 + headTilt;

  const shoulderRot = spineLean + spec.shoulderTiltOffset;
  const shoulderDrop = 10.5 + (metrics.shoulderHalf - 37) * 0.14;
  const shoulderL = rotateAround(
    { x: chestCenter.x - metrics.shoulderHalf, y: chestCenter.y + shoulderDrop },
    chestCenter,
    shoulderRot
  );
  const shoulderR = rotateAround(
    { x: chestCenter.x + metrics.shoulderHalf, y: chestCenter.y + shoulderDrop },
    chestCenter,
    shoulderRot
  );
  const waistL = rotateAround(
    { x: waistCenter.x - metrics.waistHalf, y: waistCenter.y },
    waistCenter,
    spineLean
  );
  const waistR = rotateAround(
    { x: waistCenter.x + metrics.waistHalf, y: waistCenter.y },
    waistCenter,
    spineLean
  );
  const hipL = rotateAround(
    { x: pelvisCenter.x - metrics.hipHalf, y: pelvisCenter.y + 4 },
    pelvisCenter,
    spec.pelvisTilt
  );
  const hipR = rotateAround(
    { x: pelvisCenter.x + metrics.hipHalf, y: pelvisCenter.y + 4 },
    pelvisCenter,
    spec.pelvisTilt
  );
  const crotch = rotateAround(
    { x: pelvisCenter.x, y: pelvisCenter.y + 20 },
    pelvisCenter,
    spec.pelvisTilt
  );

  const upperLen = 48;
  const foreLen = spec.forearmShoulderScaled
    ? 58 * (0.4 + 0.6 * (metrics.shoulderHalf / 37))
    : 43;

  const upperAngleL = spec.armL.upper + armSpread * spec.armL.spreadWeight;
  const foreAngleL = spec.armL.fore + armSpread * spec.armL.spreadWeight * 0.65;
  const upperAngleR = spec.armR.upper + armSpread * spec.armR.spreadWeight;
  const foreAngleR = spec.armR.fore + armSpread * spec.armR.spreadWeight * 0.65;

  const elbowL = limbEnd(shoulderL, upperLen, upperAngleL + spineLean * 0.35, -1);
  let wristL = limbEnd(elbowL, foreLen, foreAngleL + spineLean * 0.35, -1);

  const elbowR = limbEnd(shoulderR, upperLen, upperAngleR - spineLean * 0.35, 1);
  let wristR = limbEnd(elbowR, foreLen, foreAngleR - spineLean * 0.35, 1);

  // 声明式腕部锚点覆写（如插兜、托腮），避免在引擎内对 poseId 做特判
  if (spec.armL.wristTarget === 'pocket') {
    wristL = { x: hipL.x + 9 * metrics.limbScale, y: hipL.y + 2 };
  } else if (spec.armL.wristTarget === 'chin') {
    wristL = { x: neckTop.x - 11, y: neckTop.y + 1 };
  }

  if (spec.armR.wristTarget === 'pocket') {
    wristR = { x: hipR.x - 9 * metrics.limbScale, y: hipR.y + 2 };
  } else if (spec.armR.wristTarget === 'chin') {
    wristR = { x: neckTop.x + 11, y: neckTop.y + 1 };
  }

  const socketInset = metrics.hipHalf * 0.47;
  const socketL: Point2D = { x: hipL.x + socketInset, y: hipL.y + 4 };
  const socketR: Point2D = { x: hipR.x - socketInset, y: hipR.y + 4 };
  const stanceScale = clamp(metrics.hipHalf / 35, 0.84, 1.18);

  const legL = solveLegIK({
    socket: socketL,
    ankleX:
      pelvisCenter.x +
      spec.legL.ankleOffsetX * (spec.legL.ignoreStanceScale ? 1 : stanceScale),
    liftY: spec.legL.liftY,
    kneeOutSign: spec.legL.kneeOutSign ?? -1,
  });
  const legR = solveLegIK({
    socket: socketR,
    ankleX:
      pelvisCenter.x +
      spec.legR.ankleOffsetX * (spec.legR.ignoreStanceScale ? 1 : stanceScale),
    liftY: spec.legR.liftY,
    kneeOutSign: spec.legR.kneeOutSign ?? 1,
  });

  let handGestureL: ResolvedHandGesture = spec.armL.gesture;
  let handGestureR: ResolvedHandGesture = spec.armR.gesture;

  const customGesture = params?.handGesture;
  if (customGesture && customGesture !== 'auto') {
    const target = spec.customGestureTarget ?? 'both';
    if (target === 'left') {
      handGestureL = customGesture;
    } else if (target === 'right') {
      handGestureR = customGesture;
    } else {
      handGestureL = customGesture;
      handGestureR = customGesture;
    }
  }

  if (params?.hasHandheldProp && spec.propMode === 'handheld') {
    if (spec.propHand === 'left' && handGestureL !== 'pocketTucked') {
      handGestureL = 'holding';
    } else if (spec.propHand === 'right' && handGestureR !== 'pocketTucked') {
      handGestureR = 'holding';
    }
  }

  const handAngleL = forearmAngleDeg(elbowL, wristL) + (spec.handBiasL ?? 0);
  const handAngleR = forearmAngleDeg(elbowR, wristR) + (spec.handBiasR ?? 0);

  const propElbow = spec.propHand === 'left' ? elbowL : elbowR;
  const propWrist = spec.propHand === 'left' ? wristL : wristR;
  const fdx = propWrist.x - propElbow.x;
  const fdy = propWrist.y - propElbow.y;
  const fLen = Math.hypot(fdx, fdy) || 1;
  const palmGripPoint: Point2D = {
    x: propWrist.x + (fdx / fLen) * 6.5,
    y: propWrist.y + (fdy / fLen) * 6.5,
  };

  const propAnchor =
    spec.propMode === 'crookHang' ? lerpPoint(elbowL, wristL, 0.35) : palmGripPoint;
  const propAngle =
    spec.propMode === 'crookHang'
      ? 0
      : (spec.propHand === 'left' ? handAngleL : handAngleR) * 0.25;

  return {
    id: pose,
    metrics,
    pelvisCenter,
    pelvisTilt: spec.pelvisTilt,
    spineLean,
    neckTop,
    neckBase,
    headOffset,
    headRotation,
    shoulderL,
    shoulderR,
    elbowL,
    elbowR,
    wristL,
    wristR,
    handAngleL,
    handAngleR,
    handGestureL,
    handGestureR,
    armsOrder: {
      left: spec.armL.z,
      right: spec.armR.z,
    },
    waistL,
    waistR,
    hipL,
    hipR,
    crotch,
    kneeL: legL.knee,
    kneeR: legR.knee,
    ankleL: legL.ankle,
    ankleR: legR.ankle,
    footAngleL: spec.legL.footAngle,
    footAngleR: spec.legR.footAngle,
    armsOverTorso: spec.armL.z === 'front' || spec.armR.z === 'front',
    propHand: spec.propHand,
    propAnchor,
    propAngle,
    propMode: spec.propMode,
  };
}
