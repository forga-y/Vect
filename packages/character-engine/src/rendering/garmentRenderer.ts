import { fmt, hashPathId, lerpPoint } from '../geometry/math';
import {
  buildForearmStrokePath,
  buildSmoothLimbPath,
  renderExposedWristAndHand,
  renderSingleArmSkin,
} from '../pose/kinematics';
import type {
  CharacterPalette,
  GarmentBlueprint,
  GarmentBuilder,
  Point2D,
  PoseRig,
  TorsoCut,
  TrouserRise,
} from '../types';

/**
 * 通用裤装蒙皮渲染器：支持常规直筒(regular)、Y2K 低腰微喇(lowRise)与韩系/日系阔腿垂坠(wideLeg)
 */
export function renderTrousers(
  rig: PoseRig,
  fill: string,
  palette: CharacterPalette,
  rise: TrouserRise = 'regular'
): string {
  const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const outerW = (sw * 2).toFixed(2);
  const ls = rig.metrics.limbScale;
  const socketInset = rig.metrics.hipHalf * 0.47;

  const socketL: Point2D = { x: rig.hipL.x + socketInset, y: rig.hipL.y + 4 };
  const socketR: Point2D = { x: rig.hipR.x - socketInset, y: rig.hipR.y + 4 };

  const riseRatio = rise === 'lowRise' ? 0.62 : 0.16;
  const topL = lerpPoint(rig.waistL, rig.hipL, riseRatio);
  const topR = lerpPoint(rig.waistR, rig.hipR, riseRatio);
  const pelvisBlock = `M${fmt(topL.x + 2)} ${fmt(topL.y)} L${fmt(topR.x - 2)} ${fmt(topR.y)} Q${fmt(rig.hipR.x)} ${fmt(rig.hipR.y - 2)} ${fmt(rig.hipR.x - 0.5)} ${fmt(rig.hipR.y + 6)} L${fmt(rig.crotch.x)} ${fmt(rig.crotch.y + 2)} L${fmt(rig.hipL.x + 0.5)} ${fmt(rig.hipL.y + 6)} Q${fmt(rig.hipL.x)} ${fmt(rig.hipL.y - 2)} ${fmt(topL.x + 2)} ${fmt(topL.y)} Z`;

  const r0 = rise === 'wideLeg' ? 17.2 * ls : rise === 'lowRise' ? 16.4 * ls : 15.8 * ls;
  const r1 = rise === 'wideLeg' ? 14.8 * ls : rise === 'lowRise' ? 13.8 * ls : 12.2 * ls;
  const r2 =
    rise === 'wideLeg'
      ? Math.max(11.4, Math.min(15.0, 13.2 * ls))
      : rise === 'lowRise'
      ? Math.max(11.0, Math.min(14.2, 12.5 * ls))
      : Math.max(8.0, Math.min(10.8, 9.2 * ls));

  const legPathL = buildSmoothLimbPath({
    p0: socketL,
    p1: rig.kneeL,
    p2: { x: rig.ankleL.x, y: rig.ankleL.y - 1 },
    r0,
    r1,
    r2,
    startCap: 'round',
    endCap: 'cuff',
  });
  const legPathR = buildSmoothLimbPath({
    p0: socketR,
    p1: rig.kneeR,
    p2: { x: rig.ankleR.x, y: rig.ankleR.y - 1 },
    r0,
    r1,
    r2,
    startCap: 'round',
    endCap: 'cuff',
  });

  return `
    <g>
      ${
        isFlat
          ? ''
          : `<path d="${pelvisBlock}" fill="none" stroke="${ink}" stroke-width="${outerW}" stroke-linejoin="round"/>
             <path d="${legPathL}" fill="none" stroke="${ink}" stroke-width="${outerW}" stroke-linejoin="round"/>
             <path d="${legPathR}" fill="none" stroke="${ink}" stroke-width="${outerW}" stroke-linejoin="round"/>`
      }
      <path d="${legPathL}" fill="${fill}"/>
      <path d="${legPathR}" fill="${fill}"/>
      <path d="${pelvisBlock}" fill="${fill}"/>
      ${
        isFlat
          ? `<line x1="${fmt(rig.pelvisCenter.x)}" y1="${fmt(rig.pelvisCenter.y + 3)}" x2="${fmt(rig.crotch.x)}" y2="${fmt(rig.crotch.y + 1)}" stroke="${palette.ink}" stroke-opacity="0.16" stroke-width="1.4" stroke-linecap="round"/>`
          : `<line x1="${fmt(rig.pelvisCenter.x)}" y1="${fmt(rig.pelvisCenter.y - (rise === 'lowRise' ? -4 : 2))}" x2="${fmt(rig.crotch.x)}" y2="${fmt(rig.crotch.y + 1)}" stroke="${ink}" stroke-width="${(dw * 0.85).toFixed(2)}" stroke-linecap="round"/>`
      }
    </g>
  `;
}

/**
 * 露腰短款中段肌肤桥接层（用于 Y2K / 偶像舞台露脐装，平滑衔接腰线与低腰下装）
 */
function renderExposedMidriffBridge(
  rig: PoseRig,
  palette: CharacterPalette,
  isPortraitBust: boolean
): string {
  const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
  const sw = palette.strokeWidth;
  const outerW = (sw * 2).toFixed(2);
  const topL = lerpPoint(rig.shoulderL, rig.waistL, 0.72);
  const topR = lerpPoint(rig.shoulderR, rig.waistR, 0.72);
  const botL = isPortraitBust ? { x: rig.waistL.x - 1, y: 234 } : lerpPoint(rig.waistL, rig.hipL, 0.78);
  const botR = isPortraitBust ? { x: rig.waistR.x + 1, y: 234 } : lerpPoint(rig.waistR, rig.hipR, 0.78);

  const skinPath = `M${fmt(topL.x)} ${fmt(topL.y)} L${fmt(topR.x)} ${fmt(topR.y)} Q${fmt(rig.waistR.x)} ${fmt(rig.waistR.y)} ${fmt(botR.x)} ${fmt(botR.y)} L${fmt(botL.x)} ${fmt(botL.y)} Q${fmt(rig.waistL.x)} ${fmt(rig.waistL.y)} ${fmt(topL.x)} ${fmt(topL.y)} Z`;
  const navelY = rig.waistL.y + 9;

  return `
    <g>
      ${isFlat ? '' : `<path d="${skinPath}" fill="none" stroke="${palette.ink}" stroke-width="${outerW}" stroke-linejoin="round"/>`}
      <path d="${skinPath}" fill="${palette.skin}"/>
      ${
        !isPortraitBust && !isFlat && palette.mode !== 'lineSketch'
          ? `<circle cx="${fmt(rig.pelvisCenter.x)}" cy="${fmt(navelY)}" r="1.2" fill="${palette.ink}" fill-opacity="0.35"/>`
          : ''
      }
    </g>
  `;
}

/**
 * 校园/Y2K/二次元通用百褶短裙蒙皮渲染器
 */
export function renderPleatedMiniSkirt(
  rig: PoseRig,
  skirtFill: string,
  trimFill: string,
  palette: CharacterPalette,
  lowRise = false
): string {
  const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const outerW = (sw * 2).toFixed(2);

  const wTopL = lowRise ? lerpPoint(rig.waistL, rig.hipL, 0.45) : rig.waistL;
  const wTopR = lowRise ? lerpPoint(rig.waistR, rig.hipR, 0.45) : rig.waistR;
  const wy = wTopL.y + 2;
  const hemY = rig.kneeL.y - 26;
  const cx = rig.pelvisCenter.x;
  const hemSpread = rig.metrics.hipHalf + 11;

  const skirtPath = `M${fmt(wTopL.x)} ${fmt(wy)} L${fmt(wTopR.x)} ${fmt(wy)} C${fmt(rig.hipR.x + 7)} ${fmt(rig.hipR.y)}, ${fmt(cx + hemSpread + 1)} ${fmt(hemY - 10)}, ${fmt(cx + hemSpread)} ${fmt(hemY)} Q${fmt(cx)} ${fmt(hemY + 5)} ${fmt(cx - hemSpread)} ${fmt(hemY)} C${fmt(cx - hemSpread - 1)} ${fmt(hemY - 10)}, ${fmt(rig.hipL.x - 7)} ${fmt(rig.hipL.y)}, ${fmt(wTopL.x)} ${fmt(wy)} Z`;

  return `
    <g>
      ${isFlat ? '' : `<path d="${skirtPath}" fill="none" stroke="${ink}" stroke-width="${outerW}" stroke-linejoin="round"/>`}
      <path d="${skirtPath}" fill="${skirtFill}"/>
      <path d="M${fmt(cx - hemSpread + 2)} ${fmt(hemY - 7)} Q${fmt(cx)} ${fmt(hemY - 3)} ${fmt(cx + hemSpread - 2)} ${fmt(hemY - 7)}" fill="none" stroke="${trimFill}" stroke-width="2.4" stroke-linecap="round"/>
      ${
        isFlat
          ? ''
          : `
            <line x1="${fmt(cx - 14)}" y1="${fmt(wy + 6)}" x2="${fmt(cx - hemSpread * 0.56)}" y2="${fmt(hemY - 1)}" stroke="${ink}" stroke-opacity="0.42" stroke-width="${(dw * 0.72).toFixed(2)}" stroke-linecap="round"/>
            <line x1="${fmt(cx - 5)}" y1="${fmt(wy + 6)}" x2="${fmt(cx - hemSpread * 0.2)}" y2="${fmt(hemY + 1)}" stroke="${ink}" stroke-opacity="0.42" stroke-width="${(dw * 0.72).toFixed(2)}" stroke-linecap="round"/>
            <line x1="${fmt(cx + 5)}" y1="${fmt(wy + 6)}" x2="${fmt(cx + hemSpread * 0.2)}" y2="${fmt(hemY + 1)}" stroke="${ink}" stroke-opacity="0.42" stroke-width="${(dw * 0.72).toFixed(2)}" stroke-linecap="round"/>
            <line x1="${fmt(cx + 14)}" y1="${fmt(wy + 6)}" x2="${fmt(cx + hemSpread * 0.56)}" y2="${fmt(hemY - 1)}" stroke="${ink}" stroke-opacity="0.42" stroke-width="${(dw * 0.72).toFixed(2)}" stroke-linecap="round"/>
          `
      }
      <rect x="${fmt(wTopL.x - 1)}" y="${fmt(wy - 2)}" width="${fmt(wTopR.x - wTopL.x + 2)}" height="5.5" rx="2" fill="${trimFill}" ${
        isFlat ? '' : `stroke="${ink}" stroke-width="${(dw * 0.78).toFixed(2)}"`
      }/>
    </g>
  `;
}

/**
 * 森系/日系/韩系通用中长款 A 字层次裙蒙皮渲染器
 */
export function renderAlineMidiSkirt(
  rig: PoseRig,
  skirtFill: string,
  trimFill: string,
  palette: CharacterPalette,
  tiered = false
): string {
  const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const outerW = (sw * 2).toFixed(2);

  const wL = rig.waistL.x;
  const wR = rig.waistR.x;
  const wy = rig.waistL.y + 1;
  const hemY = Math.min(rig.ankleL.y, rig.ankleR.y) - (tiered ? 26 : 42);
  const cx = rig.pelvisCenter.x;
  const hemSpread = rig.metrics.hipHalf + (tiered ? 15 : 10);

  const skirtPath = `M${fmt(wL)} ${fmt(wy)} L${fmt(wR)} ${fmt(wy)} C${fmt(rig.hipR.x + 6)} ${fmt(rig.hipR.y)}, ${fmt(cx + hemSpread + 2)} ${fmt(hemY - 22)}, ${fmt(cx + hemSpread)} ${fmt(hemY)} Q${fmt(cx)} ${fmt(hemY + 6)} ${fmt(cx - hemSpread)} ${fmt(hemY)} C${fmt(cx - hemSpread - 2)} ${fmt(hemY - 22)}, ${fmt(rig.hipL.x - 6)} ${fmt(rig.hipL.y)}, ${fmt(wL)} ${fmt(wy)} Z`;
  const midY = wy + (hemY - wy) * 0.56;
  const midSpread = rig.metrics.hipHalf + 7;

  return `
    <g>
      ${isFlat ? '' : `<path d="${skirtPath}" fill="none" stroke="${ink}" stroke-width="${outerW}" stroke-linejoin="round"/>`}
      <path d="${skirtPath}" fill="${skirtFill}"/>
      ${
        tiered
          ? `<path d="M${fmt(cx - midSpread)} ${fmt(midY)} Q${fmt(cx)} ${fmt(midY + 6)} ${fmt(cx + midSpread)} ${fmt(midY)}" fill="none" stroke="${isFlat ? trimFill : ink}" stroke-opacity="${isFlat ? '0.65' : '0.45'}" stroke-width="${(isFlat ? 2.0 : dw * 0.85).toFixed(2)}"/>
             <path d="M${fmt(cx - hemSpread + 2)} ${fmt(hemY - 8)} Q${fmt(cx)} ${fmt(hemY - 4)} ${fmt(cx + hemSpread - 2)} ${fmt(hemY - 8)}" fill="none" stroke="${trimFill}" stroke-width="2.6" stroke-linecap="round"/>`
          : !isFlat
          ? `<line x1="${fmt(cx - 8)}" y1="${fmt(wy + 10)}" x2="${fmt(cx - hemSpread * 0.35)}" y2="${fmt(hemY - 6)}" stroke="${ink}" stroke-opacity="0.24" stroke-width="${(dw * 0.72).toFixed(2)}" stroke-linecap="round"/>
             <line x1="${fmt(cx + 8)}" y1="${fmt(wy + 10)}" x2="${fmt(cx + hemSpread * 0.35)}" y2="${fmt(hemY - 6)}" stroke="${ink}" stroke-opacity="0.24" stroke-width="${(dw * 0.72).toFixed(2)}" stroke-linecap="round"/>`
          : ''
      }
      <rect x="${fmt(wL - 1)}" y="${fmt(wy - 2)}" width="${fmt(wR - wL + 2)}" height="5.5" rx="2" fill="${trimFill}" ${
        isFlat ? '' : `stroke="${ink}" stroke-width="${(dw * 0.8).toFixed(2)}"`
      }/>
    </g>
  `;
}

/**
 * 新中式马面百褶裙蒙皮渲染器：自适应腰围、胯宽与裙摆下缘
 */
export function renderMamianSkirt(
  rig: PoseRig,
  skirtFill: string,
  trimFill: string,
  palette: CharacterPalette
): string {
  const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const outerW = (sw * 2).toFixed(2);

  const wL = rig.waistL.x + 1;
  const wR = rig.waistR.x - 1;
  const wy = rig.waistL.y + 3;
  const hemY = Math.min(rig.ankleL.y, rig.ankleR.y) - 22;
  const cx = rig.pelvisCenter.x;
  const hemSpread = rig.metrics.hipHalf + 9;
  const wScale = rig.metrics.waistHalf / 30.5;
  const panelTopHalf = 9.5 * Math.max(0.82, wScale);
  const panelBotHalf = 13.5 * Math.max(0.85, hemSpread / 44);

  const skirtPath = `M${fmt(wL)} ${fmt(wy)} L${fmt(wR)} ${fmt(wy)} C${fmt(rig.hipR.x + 6)} ${fmt(rig.hipR.y)}, ${fmt(cx + hemSpread + 2)} ${fmt(hemY - 18)}, ${fmt(cx + hemSpread)} ${fmt(hemY)} Q${fmt(cx)} ${fmt(hemY + 4)} ${fmt(cx - hemSpread)} ${fmt(hemY)} C${fmt(cx - hemSpread - 2)} ${fmt(hemY - 18)}, ${fmt(rig.hipL.x - 6)} ${fmt(rig.hipL.y)}, ${fmt(wL)} ${fmt(wy)} Z`;

  return `
    <g>
      ${isFlat ? '' : `<path d="${skirtPath}" fill="none" stroke="${ink}" stroke-width="${outerW}" stroke-linejoin="round"/>`}
      <path d="${skirtPath}" fill="${skirtFill}"/>
      <path d="M${fmt(cx - panelTopHalf)} ${fmt(wy)} L${fmt(cx + panelTopHalf)} ${fmt(wy)} L${fmt(cx + panelBotHalf)} ${fmt(hemY + 1)} Q${fmt(cx)} ${fmt(hemY + 3)} ${fmt(cx - panelBotHalf)} ${fmt(hemY + 1)} Z" fill="${skirtFill}" ${
        isFlat ? '' : `stroke="${ink}" stroke-width="${(dw * 0.85).toFixed(2)}" stroke-linejoin="round"`
      }/>
      ${
        isFlat
          ? ''
          : `<line x1="${fmt(cx - panelTopHalf - 5)}" y1="${fmt(wy + 6)}" x2="${fmt(cx - hemSpread * 0.62)}" y2="${fmt(hemY)}" stroke="${ink}" stroke-opacity="0.45" stroke-width="${(dw * 0.72).toFixed(2)}" stroke-linecap="round"/>
             <line x1="${fmt(cx - panelTopHalf - 11)}" y1="${fmt(wy + 10)}" x2="${fmt(cx - hemSpread * 0.84)}" y2="${fmt(hemY - 1)}" stroke="${ink}" stroke-opacity="0.45" stroke-width="${(dw * 0.72).toFixed(2)}" stroke-linecap="round"/>
             <line x1="${fmt(cx + panelTopHalf + 5)}" y1="${fmt(wy + 6)}" x2="${fmt(cx + hemSpread * 0.62)}" y2="${fmt(hemY)}" stroke="${ink}" stroke-opacity="0.45" stroke-width="${(dw * 0.72).toFixed(2)}" stroke-linecap="round"/>
             <line x1="${fmt(cx + panelTopHalf + 11)}" y1="${fmt(wy + 10)}" x2="${fmt(cx + hemSpread * 0.84)}" y2="${fmt(hemY - 1)}" stroke="${ink}" stroke-opacity="0.45" stroke-width="${(dw * 0.72).toFixed(2)}" stroke-linecap="round"/>`
      }
      <path d="M${fmt(cx - hemSpread + 1)} ${fmt(hemY - 10)} Q${fmt(cx)} ${fmt(hemY - 7)} ${fmt(cx + hemSpread - 1)} ${fmt(hemY - 10)}" fill="none" stroke="${trimFill}" stroke-width="3.2" stroke-linecap="round"/>
      <rect x="${fmt(wL - 1)}" y="${fmt(wy - 2)}" width="${fmt(wR - wL + 2)}" height="6.5" rx="2.5" fill="${trimFill}" ${
        isFlat ? '' : `stroke="${ink}" stroke-width="${(dw * 0.82).toFixed(2)}"`
      }/>
    </g>
  `;
}

interface ArmRenderLayers {
  sleevePath: string;
  forearmStrokePath: string;
  creaseSvg: string;
  armpitSeamSvg: string;
  underSkinAndHand: string;
}

function buildArmLayers(params: {
  side: 'left' | 'right';
  rig: PoseRig;
  palette: CharacterPalette;
  shortSleeve: boolean;
}): ArmRenderLayers {
  const { side, rig, palette, shortSleeve } = params;
  const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
  const shoulder = side === 'left' ? rig.shoulderL : rig.shoulderR;
  const elbow = side === 'left' ? rig.elbowL : rig.elbowR;
  const wrist = side === 'left' ? rig.wristL : rig.wristR;
  const gesture = side === 'left' ? rig.handGestureL : rig.handGestureR;
  const handAngle = side === 'left' ? rig.handAngleL : rig.handAngleR;
  const ls = rig.metrics.limbScale;

  const isHanging = elbow.y > shoulder.y + 18 && Math.abs(elbow.x - shoulder.x) < 28;
  const seamStartX = shoulder.x + (side === 'left' ? 6.0 * ls : -6.0 * ls);
  const seamEndX = shoulder.x + (side === 'left' ? 7.5 * ls : -7.5 * ls);
  const armpitSeamSvg =
    !isFlat && isHanging
      ? `<path d="M${fmt(seamStartX)} ${fmt(shoulder.y + 9.5)} Q${fmt(seamEndX)} ${fmt(shoulder.y + 13.0)} ${fmt(seamEndX)} ${fmt(shoulder.y + 16.5)}" fill="none" stroke="${palette.ink}" stroke-opacity="0.34" stroke-width="${(palette.detailStrokeWidth * 0.78).toFixed(2)}" stroke-linecap="round"/>`
      : '';

  if (shortSleeve) {
    const mid = lerpPoint(shoulder, elbow, 0.4);
    const pMid = lerpPoint(shoulder, mid, 0.5);
    const r0 = 8.4 * ls;
    const r1 = 8.0 * ls;
    const r2 = 7.4 * ls;
    const sleevePath = buildSmoothLimbPath({
      p0: shoulder,
      p1: pMid,
      p2: mid,
      r0,
      r1,
      r2,
      startCap: 'round',
      endCap: 'cuff',
    });
    const forearmStrokePath = buildForearmStrokePath({
      p0: shoulder,
      p1: pMid,
      p2: mid,
      r0,
      r1,
      r2,
    });
    const skinAndHand = renderSingleArmSkin(side, rig, palette, true);
    return {
      sleevePath,
      forearmStrokePath,
      creaseSvg: '',
      armpitSeamSvg,
      underSkinAndHand: skinAndHand,
    };
  }

  const isPocketed = gesture === 'pocketTucked';
  const cuffPoint = isPocketed ? wrist : lerpPoint(elbow, wrist, 0.85);

  const r0 = 8.4 * ls;
  const r1 = 7.7 * ls;
  const r2 = Math.max(5.6, Math.min(8.0, 6.6 * ls));

  const sleevePath = buildSmoothLimbPath({
    p0: shoulder,
    p1: elbow,
    p2: cuffPoint,
    r0,
    r1,
    r2,
    startCap: 'round',
    endCap: 'cuff',
  });

  const forearmStrokePath = buildForearmStrokePath({
    p0: shoulder,
    p1: elbow,
    p2: cuffPoint,
    r0,
    r1,
    r2,
  });

  let creaseSvg = '';
  if (!isFlat) {
    const v1x = shoulder.x - elbow.x;
    const v1y = shoulder.y - elbow.y;
    const v2x = cuffPoint.x - elbow.x;
    const v2y = cuffPoint.y - elbow.y;
    const l1 = Math.hypot(v1x, v1y) || 1;
    const l2 = Math.hypot(v2x, v2y) || 1;
    const dot = (v1x * v2x + v1y * v2y) / (l1 * l2);
    if (dot > -0.55) {
      const bx = v1x / l1 + v2x / l2;
      const by = v1y / l1 + v2y / l2;
      const bLen = Math.hypot(bx, by) || 1;
      const ux = bx / bLen;
      const uy = by / bLen;
      creaseSvg = `<line x1="${fmt(elbow.x + ux * r1)}" y1="${fmt(elbow.y + uy * r1)}" x2="${fmt(elbow.x + ux * (r1 * 0.46))}" y2="${fmt(elbow.y + uy * (r1 * 0.46))}" stroke="${palette.ink}" stroke-opacity="0.34" stroke-width="${(palette.strokeWidth * 0.68).toFixed(2)}" stroke-linecap="round"/>`;
    }
  }

  const exposedWristAndHand = isPocketed
    ? ''
    : renderExposedWristAndHand({
        side,
        elbow,
        wrist,
        gesture,
        handAngle,
        palette,
        limbScale: ls,
      });

  return {
    sleevePath,
    forearmStrokePath,
    creaseSvg,
    armpitSeamSvg,
    underSkinAndHand: exposedWristAndHand,
  };
}

export function renderUnifiedTopWithArms(params: {
  rig: PoseRig;
  torsoPath: string;
  torsoFill: string;
  sleeveFill: string;
  palette: CharacterPalette;
  shortSleeve?: boolean;
  collarOverlay?: string;
  interiorDetails: string;
}): string {
  const {
    rig,
    torsoPath,
    torsoFill,
    sleeveFill,
    palette,
    shortSleeve = false,
    collarOverlay = '',
    interiorDetails,
  } = params;
  const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
  const sw = palette.strokeWidth;
  const outerW = (sw * 2).toFixed(2);
  const dx = fmt(rig.neckBase.x - 100);
  const dy = fmt(rig.neckBase.y - 140);
  const lean = fmt(rig.spineLean);
  const clipId = hashPathId(torsoPath);

  const leftBehind = rig.armsOrder.left === 'behind';
  const rightBehind = rig.armsOrder.right === 'behind';

  const leftArm = buildArmLayers({ side: 'left', rig, palette, shortSleeve });
  const rightArm = buildArmLayers({ side: 'right', rig, palette, shortSleeve });

  return `
    ${rightBehind ? rightArm.underSkinAndHand : ''}
    ${leftBehind ? leftArm.underSkinAndHand : ''}

    ${
      isFlat
        ? ''
        : `<path d="${rightArm.sleevePath}" fill="none" stroke="${palette.ink}" stroke-width="${outerW}" stroke-linejoin="round"/>
           <path d="${leftArm.sleevePath}" fill="none" stroke="${palette.ink}" stroke-width="${outerW}" stroke-linejoin="round"/>
           <path d="${torsoPath}" fill="none" stroke="${palette.ink}" stroke-width="${outerW}" stroke-linejoin="round"/>`
    }

    ${rightBehind ? `<path d="${rightArm.sleevePath}" fill="${sleeveFill}"/>${rightArm.creaseSvg}` : ''}
    ${leftBehind ? `<path d="${leftArm.sleevePath}" fill="${sleeveFill}"/>${leftArm.creaseSvg}` : ''}
    <path d="${torsoPath}" fill="${torsoFill}"/>

    ${rightBehind ? rightArm.armpitSeamSvg : ''}
    ${leftBehind ? leftArm.armpitSeamSvg : ''}

    <defs>
      <clipPath id="${clipId}">
        <path d="${torsoPath}"/>
      </clipPath>
    </defs>
    <g clip-path="url(#${clipId})">
      <g transform="translate(${dx}, ${dy}) rotate(${lean}, 100, 140)">
        ${interiorDetails}
      </g>
    </g>
    ${
      collarOverlay
        ? `<g transform="translate(${dx}, ${dy}) rotate(${lean}, 100, 140)">${collarOverlay}</g>`
        : ''
    }

    ${!rightBehind ? `${rightArm.underSkinAndHand}<path d="${rightArm.sleevePath}" fill="${sleeveFill}"/>${isFlat ? '' : `<path d="${rightArm.forearmStrokePath}" fill="none" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`}${rightArm.creaseSvg}` : ''}
    ${!leftBehind ? `${leftArm.underSkinAndHand}<path d="${leftArm.sleevePath}" fill="${sleeveFill}"/>${isFlat ? '' : `<path d="${leftArm.forearmStrokePath}" fill="none" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`}${leftArm.creaseSvg}` : ''}
  `;
}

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

/** 从数据层传入的 GarmentBuilder 蒙皮生成完整服装 SVG */
export function renderGarmentFromBlueprint(
  builder: GarmentBuilder,
  rig: PoseRig,
  palette: CharacterPalette,
  isPortraitBust: boolean
): string {
  const bp: GarmentBlueprint = builder(palette, isPortraitBust, rig.metrics);
  const torsoPath = buildTorsoPath(bp.cut, rig, isPortraitBust, bp.coatBottom ?? 318);

  return `
    ${bp.cut === 'crop' ? renderExposedMidriffBridge(rig, palette, isPortraitBust) : ''}
    ${!isPortraitBust && bp.hasTrousers ? renderTrousers(rig, bp.trouserFill, palette, bp.trouserRise ?? 'regular') : ''}
    ${!isPortraitBust && bp.skirtOverlay ? bp.skirtOverlay(rig, palette) : ''}
    ${renderUnifiedTopWithArms({
      rig,
      torsoPath,
      torsoFill: bp.torsoFill,
      sleeveFill: bp.sleeveFill,
      palette,
      shortSleeve: bp.shortSleeve,
      collarOverlay: bp.collarOverlay,
      interiorDetails: bp.details,
    })}
    ${!isPortraitBust && bp.beltOverlay ? bp.beltOverlay(rig, palette) : ''}
  `;
}

