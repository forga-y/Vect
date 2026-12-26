import { fmt, lerpPoint } from '../../geometry/math';
import type { CharacterPalette, PoseRig } from '../../types';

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
