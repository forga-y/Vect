import { fmt, lerpPoint } from '../../geometry/math';
import type { Point2D, PoseRig, TorsoCut } from '../../types';

/**
 * 根据衣身剪裁类型（fitted / crop / coat / dress / mandarin / hanfuRobe）与骨骼生成躯干闭合路径
 */
export function buildTorsoPath(
  cut: TorsoCut,
  rig: PoseRig,
  isPortraitBust: boolean,
  coatBottom = 318
): string {
  const m = rig.metrics;
  const r0 = 8.4 * m.limbScale;
  const nlX = rig.neckBase.x - 13 * m.neckScale;
  const nrX = rig.neckBase.x + 13 * m.neckScale;
  const nl = fmt(nlX);
  const nr = fmt(nrX);
  const ny = fmt(rig.neckBase.y);
  const scoopMid = `${fmt(rig.neckBase.x)} ${fmt(rig.neckBase.y + 8.5)}`;

  const leftRaised = rig.elbowL.y < rig.shoulderL.y + 14;
  const rightRaised = rig.elbowR.y < rig.shoulderR.y + 14;

  const shLAnchor: Point2D = leftRaised
    ? { x: rig.shoulderL.x - 1.5, y: rig.shoulderL.y - r0 * 0.65 }
    : { x: rig.shoulderL.x - r0 * 0.9, y: rig.shoulderL.y - 1.2 };
  const shLCtrl: Point2D = {
    x: nlX + (shLAnchor.x - nlX) * 0.56,
    y: rig.neckBase.y + 3.8,
  };
  const shLInner: Point2D = leftRaised
    ? { x: rig.shoulderL.x + 1.5, y: rig.shoulderL.y + r0 * 0.72 }
    : { x: rig.shoulderL.x + 2.0, y: rig.shoulderL.y + 8.5 };

  const shRAnchor: Point2D = rightRaised
    ? { x: rig.shoulderR.x + 1.5, y: rig.shoulderR.y - r0 * 0.65 }
    : { x: rig.shoulderR.x + r0 * 0.9, y: rig.shoulderR.y - 1.2 };
  const shRCtrl: Point2D = {
    x: nrX + (shRAnchor.x - nrX) * 0.56,
    y: rig.neckBase.y + 3.8,
  };
  const shRInner: Point2D = rightRaised
    ? { x: rig.shoulderR.x - 1.5, y: rig.shoulderR.y + r0 * 0.72 }
    : { x: rig.shoulderR.x - 2.0, y: rig.shoulderR.y + 8.5 };

  const shLJoin = leftRaised
    ? `L${fmt(shLInner.x)} ${fmt(shLInner.y)}`
    : `Q${fmt(rig.shoulderL.x - r0 * 0.35)} ${fmt(rig.shoulderL.y + 5.0)} ${fmt(shLInner.x)} ${fmt(shLInner.y)}`;
  const shRJoin = rightRaised
    ? `L${fmt(shRInner.x)} ${fmt(shRInner.y)}`
    : `Q${fmt(rig.shoulderR.x + r0 * 0.35)} ${fmt(rig.shoulderR.y + 5.0)} ${fmt(shRInner.x)} ${fmt(shRInner.y)}`;

  const shLJoinUp = leftRaised
    ? `L${fmt(shLAnchor.x)} ${fmt(shLAnchor.y)}`
    : `Q${fmt(rig.shoulderL.x - r0 * 0.35)} ${fmt(rig.shoulderL.y + 5.0)} ${fmt(shLAnchor.x)} ${fmt(shLAnchor.y)}`;

  const collarTop = `M${fmt(rig.neckBase.x - 12.5 * m.neckScale)} ${fmt(rig.neckBase.y - 10)} Q${fmt(rig.neckBase.x)} ${fmt(rig.neckBase.y - 5)} ${fmt(rig.neckBase.x + 12.5 * m.neckScale)} ${fmt(rig.neckBase.y - 10)} L${nr} ${ny}`;

  if (cut === 'crop') {
    const cropL = lerpPoint(rig.shoulderL, rig.waistL, 0.85);
    const cropR = lerpPoint(rig.shoulderR, rig.waistR, 0.85);
    const cropY = rig.waistL.y - 7;
    return `M${nl} ${ny} Q${scoopMid} ${nr} ${ny} Q${fmt(shRCtrl.x)} ${fmt(shRCtrl.y)} ${fmt(shRAnchor.x)} ${fmt(shRAnchor.y)} ${shRJoin} L${fmt(cropR.x)} ${fmt(cropY)} Q${fmt(rig.pelvisCenter.x)} ${fmt(cropY + 2)} ${fmt(cropL.x)} ${fmt(cropY)} L${fmt(shLInner.x)} ${fmt(shLInner.y)} ${shLJoinUp} Q${fmt(shLCtrl.x)} ${fmt(shLCtrl.y)} ${nl} ${ny} Z`;
  }

  if (isPortraitBust) {
    const pBottom = 232;
    const wL = fmt(rig.waistL.x - 3);
    const wR = fmt(rig.waistR.x + 3);
    const isMandarin = cut === 'mandarin' || cut === 'mandarinCoat' || cut === 'dress';
    return isMandarin
      ? `${collarTop} Q${fmt(shRCtrl.x)} ${fmt(shRCtrl.y)} ${fmt(shRAnchor.x)} ${fmt(shRAnchor.y)} ${shRJoin} L${wR} ${pBottom} L${wL} ${pBottom} L${fmt(shLInner.x)} ${fmt(shLInner.y)} ${shLJoinUp} Q${fmt(shLCtrl.x)} ${fmt(shLCtrl.y)} ${nl} ${ny} Z`
      : `M${nl} ${ny} Q${scoopMid} ${nr} ${ny} Q${fmt(shRCtrl.x)} ${fmt(shRCtrl.y)} ${fmt(shRAnchor.x)} ${fmt(shRAnchor.y)} ${shRJoin} L${wR} ${pBottom} L${wL} ${pBottom} L${fmt(shLInner.x)} ${fmt(shLInner.y)} ${shLJoinUp} Q${fmt(shLCtrl.x)} ${fmt(shLCtrl.y)} ${nl} ${ny} Z`;
  }

  const hemL = lerpPoint(rig.waistL, rig.hipL, 0.35);
  const hemR = lerpPoint(rig.waistR, rig.hipR, 0.35);
  const hemY = rig.waistL.y + 20;

  switch (cut) {
    case 'coat':
      return `M${nl} ${ny} Q${scoopMid} ${nr} ${ny} Q${fmt(shRCtrl.x)} ${fmt(shRCtrl.y)} ${fmt(shRAnchor.x)} ${fmt(shRAnchor.y)} ${shRJoin} L${fmt(rig.waistR.x + 1)} ${fmt(rig.waistR.y)} L${fmt(rig.hipR.x + 5)} ${coatBottom} L${fmt(rig.hipL.x - 5)} ${coatBottom} L${fmt(rig.waistL.x - 1)} ${fmt(rig.waistL.y)} L${fmt(shLInner.x)} ${fmt(shLInner.y)} ${shLJoinUp} Q${fmt(shLCtrl.x)} ${fmt(shLCtrl.y)} ${nl} ${ny} Z`;
    case 'mandarinCoat':
      return `${collarTop} Q${fmt(shRCtrl.x)} ${fmt(shRCtrl.y)} ${fmt(shRAnchor.x)} ${fmt(shRAnchor.y)} ${shRJoin} L${fmt(rig.waistR.x + 1)} ${fmt(rig.waistR.y)} L${fmt(rig.hipR.x + 5)} ${coatBottom} L${fmt(rig.hipL.x - 5)} ${coatBottom} L${fmt(rig.waistL.x - 1)} ${fmt(rig.waistL.y)} L${fmt(shLInner.x)} ${fmt(shLInner.y)} ${shLJoinUp} Q${fmt(shLCtrl.x)} ${fmt(shLCtrl.y)} ${nl} ${ny} Z`;
    case 'hanfuRobe':
      return `M${nl} ${ny} Q${scoopMid} ${nr} ${ny} Q${fmt(shRCtrl.x)} ${fmt(shRCtrl.y)} ${fmt(shRAnchor.x)} ${fmt(shRAnchor.y)} ${shRJoin} L${fmt(rig.waistR.x + 2)} ${fmt(rig.waistR.y)} L${fmt(rig.hipR.x + 7)} ${coatBottom} L${fmt(rig.hipL.x - 7)} ${coatBottom} L${fmt(rig.waistL.x - 2)} ${fmt(rig.waistL.y)} L${fmt(shLInner.x)} ${fmt(shLInner.y)} ${shLJoinUp} Q${fmt(shLCtrl.x)} ${fmt(shLCtrl.y)} ${nl} ${ny} Z`;
    case 'dress':
      return `${collarTop} Q${fmt(shRCtrl.x)} ${fmt(shRCtrl.y)} ${fmt(shRAnchor.x)} ${fmt(shRAnchor.y)} ${shRJoin} L${fmt(rig.waistR.x)} ${fmt(rig.waistR.y)} L${fmt(rig.hipR.x + 5)} ${coatBottom} L${fmt(rig.hipL.x - 5)} ${coatBottom} L${fmt(rig.waistL.x)} ${fmt(rig.waistL.y)} L${fmt(shLInner.x)} ${fmt(shLInner.y)} ${shLJoinUp} Q${fmt(shLCtrl.x)} ${fmt(shLCtrl.y)} ${nl} ${ny} Z`;
    case 'mandarin':
      return `${collarTop} Q${fmt(shRCtrl.x)} ${fmt(shRCtrl.y)} ${fmt(shRAnchor.x)} ${fmt(shRAnchor.y)} ${shRJoin} L${fmt(rig.waistR.x)} ${fmt(rig.waistR.y)} L${fmt(hemR.x)} ${fmt(hemY)} L${fmt(hemL.x)} ${fmt(hemY)} L${fmt(rig.waistL.x)} ${fmt(rig.waistL.y)} L${fmt(shLInner.x)} ${fmt(shLInner.y)} ${shLJoinUp} Q${fmt(shLCtrl.x)} ${fmt(shLCtrl.y)} ${nl} ${ny} Z`;
    case 'fitted':
    default:
      return `M${nl} ${ny} Q${scoopMid} ${nr} ${ny} Q${fmt(shRCtrl.x)} ${fmt(shRCtrl.y)} ${fmt(shRAnchor.x)} ${fmt(shRAnchor.y)} ${shRJoin} L${fmt(rig.waistR.x)} ${fmt(rig.waistR.y)} L${fmt(hemR.x)} ${fmt(hemY)} L${fmt(hemL.x)} ${fmt(hemY)} L${fmt(rig.waistL.x)} ${fmt(rig.waistL.y)} L${fmt(shLInner.x)} ${fmt(shLInner.y)} ${shLJoinUp} Q${fmt(shLCtrl.x)} ${fmt(shLCtrl.y)} ${nl} ${ny} Z`;
  }
}
