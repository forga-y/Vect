import { fmt, lerpPoint } from '../../geometry/math';
import { buildSmoothLimbPath } from '../../pose/limbPaths';
import type { CharacterPalette, Point2D, PoseRig, TrouserRise } from '../../types';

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
export function renderExposedMidriffBridge(
  rig: PoseRig,
  palette: CharacterPalette,
  isPortraitBust: boolean
): string {
  const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
  const sw = palette.strokeWidth;
  const outerW = (sw * 2).toFixed(2);
  const topL = lerpPoint(rig.shoulderL, rig.waistL, 0.72);
  const topR = lerpPoint(rig.shoulderR, rig.waistR, 0.72);
  const botL = isPortraitBust
    ? { x: rig.waistL.x - 1, y: 234 }
    : lerpPoint(rig.waistL, rig.hipL, 0.78);
  const botR = isPortraitBust
    ? { x: rig.waistR.x + 1, y: 234 }
    : lerpPoint(rig.waistR, rig.hipR, 0.78);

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
