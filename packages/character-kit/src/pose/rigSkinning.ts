import { clamp, lerpPoint, rotateAround } from '../geometry/math';
import type { CharacterPalette, Point2D, PoseRig } from '../types';
import { renderRigHands } from './hands';
import { renderArticulatedLimb, renderSeamlessSkinLimbWithHand } from './limbPaths';

/** 仅渲染双手图形层 */
export function renderHandsOnly(rig: PoseRig, palette: CharacterPalette): string {
  return renderRigHands(rig, palette);
}

/** 渲染单侧手臂肌肤与手掌融合层 */
export function renderSingleArmSkin(
  side: 'left' | 'right',
  rig: PoseRig,
  palette: CharacterPalette,
  fromMidUpperArm = false
): string {
  const shoulder = side === 'left' ? rig.shoulderL : rig.shoulderR;
  const elbow = side === 'left' ? rig.elbowL : rig.elbowR;
  const wrist = side === 'left' ? rig.wristL : rig.wristR;
  const gesture = side === 'left' ? rig.handGestureL : rig.handGestureR;
  const handAngle = side === 'left' ? rig.handAngleL : rig.handAngleR;
  const ls = rig.metrics.limbScale;

  const start = fromMidUpperArm ? lerpPoint(shoulder, elbow, 0.36) : shoulder;

  return renderSeamlessSkinLimbWithHand({
    p0: start,
    p1: elbow,
    wrist,
    r0: (fromMidUpperArm ? 7.2 : 9.0) * ls,
    r1: 6.3 * ls,
    rWrist: clamp(4.3 * (0.94 + (ls - 1) * 0.45), 3.7, 4.6),
    side,
    gesture,
    handAngle,
    palette,
    startCap: fromMidUpperArm ? 'flat' : 'round',
    creaseColor: palette.ink,
  });
}

/** 渲染双腿肌肤蒙皮层 */
export function renderLegsSkin(rig: PoseRig, palette: CharacterPalette): string {
  const ls = rig.metrics.limbScale;
  const socketInset = rig.metrics.hipHalf * 0.47;
  const socketL: Point2D = { x: rig.hipL.x + socketInset, y: rig.hipL.y + 4 };
  const socketR: Point2D = { x: rig.hipR.x - socketInset, y: rig.hipR.y + 4 };

  const legL = renderArticulatedLimb({
    p1: socketL,
    p2: rig.kneeL,
    p3: rig.ankleL,
    r1: 13.0 * ls,
    r2: 9.5 * ls,
    r3: clamp(6.0 * ls, 5.2, 6.8),
    fill: palette.skin,
    ink: palette.ink,
    strokeWidth: palette.strokeWidth,
    endCap: 'wrist',
    creaseColor: palette.ink,
  });

  const legR = renderArticulatedLimb({
    p1: socketR,
    p2: rig.kneeR,
    p3: rig.ankleR,
    r1: 13.0 * ls,
    r2: 9.5 * ls,
    r3: clamp(6.0 * ls, 5.2, 6.8),
    fill: palette.skin,
    ink: palette.ink,
    strokeWidth: palette.strokeWidth,
    endCap: 'wrist',
    creaseColor: palette.ink,
  });

  return `${legL}${legR}`;
}

/** 渲染可选的骨骼辅助线与关节点指示器（用于结构调试） */
export function renderSkeletonGuides(rig: PoseRig, isFullBody: boolean): string {
  const bone = (a: Point2D, b: Point2D) =>
    `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}"/>`;
  const joint = (p: Point2D, r = 2.5) =>
    `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="#ffffff" stroke="#2563eb" stroke-width="1.35"/>`;

  const headCenter = rotateAround(
    { x: 100 + rig.headOffset.x, y: 92 + rig.headOffset.y },
    { x: 100 + rig.headOffset.x, y: 121 + rig.headOffset.y },
    rig.headRotation
  );

  const socketInset = rig.metrics.hipHalf * 0.47;

  return `
    <g stroke="#2563eb" stroke-opacity="0.48" stroke-width="1.25" stroke-dasharray="3 3" fill="none">
      ${bone(rig.pelvisCenter, rig.neckBase)}
      ${bone(rig.neckBase, rig.neckTop)}
      ${bone(rig.neckTop, headCenter)}
      ${bone(rig.shoulderL, rig.shoulderR)}
      ${bone(rig.shoulderL, rig.elbowL)}
      ${bone(rig.elbowL, rig.wristL)}
      ${bone(rig.shoulderR, rig.elbowR)}
      ${bone(rig.elbowR, rig.wristR)}
      ${
        isFullBody
          ? `${bone(rig.hipL, rig.hipR)}
             ${bone({ x: rig.hipL.x + socketInset, y: rig.hipL.y + 4 }, rig.kneeL)}
             ${bone(rig.kneeL, rig.ankleL)}
             ${bone({ x: rig.hipR.x - socketInset, y: rig.hipR.y + 4 }, rig.kneeR)}
             ${bone(rig.kneeR, rig.ankleR)}`
          : ''
      }
    </g>
    <g>
      ${joint(headCenter, 2.3)}
      ${joint(rig.neckTop, 2.2)}
      ${joint(rig.shoulderL)}
      ${joint(rig.shoulderR)}
      ${joint(rig.elbowL)}
      ${joint(rig.elbowR)}
      ${joint(rig.wristL, 2.1)}
      ${joint(rig.wristR, 2.1)}
      ${
        isFullBody
          ? `${joint(rig.pelvisCenter, 2.8)}
             ${joint(rig.kneeL)}
             ${joint(rig.kneeR)}
             ${joint(rig.ankleL, 2.1)}
             ${joint(rig.ankleR, 2.1)}`
          : ''
      }
    </g>
  `;
}
