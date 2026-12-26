import { clamp, lerpPoint } from '../geometry/math';
import type { CharacterPalette, Point2D, ResolvedHandGesture } from '../types';
import { getHandGeometryParts, resolveHandMirror } from './hands';

/**
 * 沿二段关节骨骼生成连续平滑的 SVG 外轮廓路径
 * 属于“2D 骨骼蒙皮”几何底层，与上层纸娃娃挂点及堆积木分块服饰共存。
 */
export function buildSmoothLimbPath(params: {
  p0: Point2D;
  p1: Point2D;
  p2: Point2D;
  r0: number;
  r1: number;
  r2: number;
  startCap?: 'round' | 'flat';
  endCap?: 'cuff' | 'wrist' | 'round';
}): string {
  const { p0, p1, p2, r0, r1, r2, startCap = 'round', endCap = 'cuff' } = params;

  const dx1 = p1.x - p0.x;
  const dy1 = p1.y - p0.y;
  const d1 = Math.hypot(dx1, dy1);
  const dx2 = p2.x - p1.x;
  const dy2 = p2.y - p1.y;
  const d2 = Math.hypot(dx2, dy2);

  if (d1 < 1 || d2 < 1) {
    const dx = p2.x - p0.x;
    const dy = p2.y - p0.y;
    const d = Math.hypot(dx, dy) || 1;
    const ux = dx / d;
    const uy = dy / d;
    const nx = -uy;
    const ny = ux;
    const s0 = `${(p0.x + nx * r0).toFixed(1)} ${(p0.y + ny * r0).toFixed(1)}`;
    const e0 = `${(p2.x + nx * r2).toFixed(1)} ${(p2.y + ny * r2).toFixed(1)}`;
    const e1 = `${(p2.x - nx * r2).toFixed(1)} ${(p2.y - ny * r2).toFixed(1)}`;
    const s1 = `${(p0.x - nx * r0).toFixed(1)} ${(p0.y - ny * r0).toFixed(1)}`;
    const capStart =
      startCap === 'round'
        ? `Q${(p0.x - ux * r0 * 0.65).toFixed(1)} ${(p0.y - uy * r0 * 0.65).toFixed(1)} ${s0}`
        : `L${s0}`;
    const capEnd =
      endCap === 'round'
        ? `Q${(p2.x + ux * r2 * 0.65).toFixed(1)} ${(p2.y + uy * r2 * 0.65).toFixed(1)} ${e1}`
        : `Q${(p2.x + ux * 1.3).toFixed(1)} ${(p2.y + uy * 1.3).toFixed(1)} ${e1}`;
    return `M${s0} L${e0} ${capEnd} L${s1} ${capStart} Z`;
  }

  const u1 = { x: dx1 / d1, y: dy1 / d1 };
  const n1 = { x: -u1.y, y: u1.x };
  const u2 = { x: dx2 / d2, y: dy2 / d2 };
  const n2 = { x: -u2.y, y: u2.x };

  const dot = clamp(u1.x * u2.x + u1.y * u2.y, -0.92, 1);
  const cross = u1.x * u2.y - u1.y * u2.x;
  const bendAngle = Math.acos(dot);

  const bx = n1.x + n2.x;
  const by = n1.y + n2.y;
  const bLen = Math.hypot(bx, by);
  const bis = bLen > 0.05 ? { x: bx / bLen, y: by / bLen } : n1;

  const A0 = { x: p0.x + n1.x * r0, y: p0.y + n1.y * r0 };
  const B0 = { x: p0.x - n1.x * r0, y: p0.y - n1.y * r0 };
  const A2 = { x: p2.x + n2.x * r2, y: p2.y + n2.y * r2 };
  const B2 = { x: p2.x - n2.x * r2, y: p2.y - n2.y * r2 };

  const fillet = Math.min(d1 * 0.34, d2 * 0.34, r1 * 1.25);
  const innerMiterScale = clamp(1 / Math.max(0.46, Math.cos(bendAngle * 0.5)), 1, 1.22);
  const outerCtrlScale = 1.06 + (1 - dot) * 0.2;

  let sideA: string;
  let sideB: string;

  if (Math.abs(cross) < 0.05 && dot > 0.96) {
    const midA = { x: p1.x + bis.x * r1, y: p1.y + bis.y * r1 };
    const midB = { x: p1.x - bis.x * r1, y: p1.y - bis.y * r1 };
    sideA = `L${midA.x.toFixed(1)} ${midA.y.toFixed(1)} L${A2.x.toFixed(1)} ${A2.y.toFixed(1)}`;
    sideB = `L${midB.x.toFixed(1)} ${midB.y.toFixed(1)} L${B0.x.toFixed(1)} ${B0.y.toFixed(1)}`;
  } else if (cross > 0) {
    const innerA = {
      x: p1.x + bis.x * (r1 * innerMiterScale),
      y: p1.y + bis.y * (r1 * innerMiterScale),
    };
    const outInB = {
      x: p1.x - u1.x * fillet - n1.x * r1,
      y: p1.y - u1.y * fillet - n1.y * r1,
    };
    const outOutB = {
      x: p1.x + u2.x * fillet - n2.x * r1,
      y: p1.y + u2.y * fillet - n2.y * r1,
    };
    const outCtrlB = {
      x: p1.x - bis.x * (r1 * outerCtrlScale),
      y: p1.y - bis.y * (r1 * outerCtrlScale),
    };
    sideA = `L${innerA.x.toFixed(1)} ${innerA.y.toFixed(1)} L${A2.x.toFixed(1)} ${A2.y.toFixed(1)}`;
    sideB = `L${outOutB.x.toFixed(1)} ${outOutB.y.toFixed(1)} Q${outCtrlB.x.toFixed(1)} ${outCtrlB.y.toFixed(1)} ${outInB.x.toFixed(1)} ${outInB.y.toFixed(1)} L${B0.x.toFixed(1)} ${B0.y.toFixed(1)}`;
  } else {
    const outInA = {
      x: p1.x - u1.x * fillet + n1.x * r1,
      y: p1.y - u1.y * fillet + n1.y * r1,
    };
    const outOutA = {
      x: p1.x + u2.x * fillet + n2.x * r1,
      y: p1.y + u2.y * fillet + n2.y * r1,
    };
    const outCtrlA = {
      x: p1.x + bis.x * (r1 * outerCtrlScale),
      y: p1.y + bis.y * (r1 * outerCtrlScale),
    };
    const innerB = {
      x: p1.x - bis.x * (r1 * innerMiterScale),
      y: p1.y - bis.y * (r1 * innerMiterScale),
    };
    sideA = `L${outInA.x.toFixed(1)} ${outInA.y.toFixed(1)} Q${outCtrlA.x.toFixed(1)} ${outCtrlA.y.toFixed(1)} ${outOutA.x.toFixed(1)} ${outOutA.y.toFixed(1)} L${A2.x.toFixed(1)} ${A2.y.toFixed(1)}`;
    sideB = `L${innerB.x.toFixed(1)} ${innerB.y.toFixed(1)} L${B0.x.toFixed(1)} ${B0.y.toFixed(1)}`;
  }

  const endCapStr =
    endCap === 'round'
      ? `Q${(p2.x + u2.x * r2 * 0.65).toFixed(1)} ${(p2.y + u2.y * r2 * 0.65).toFixed(1)} ${B2.x.toFixed(1)} ${B2.y.toFixed(1)}`
      : endCap === 'wrist'
      ? `Q${(p2.x + u2.x * 1.8).toFixed(1)} ${(p2.y + u2.y * 1.8).toFixed(1)} ${B2.x.toFixed(1)} ${B2.y.toFixed(1)}`
      : `Q${(p2.x + u2.x * 1.3).toFixed(1)} ${(p2.y + u2.y * 1.3).toFixed(1)} ${B2.x.toFixed(1)} ${B2.y.toFixed(1)}`;

  const startCapStr =
    startCap === 'round'
      ? `Q${(p0.x - u1.x * r0 * 0.58).toFixed(1)} ${(p0.y - u1.y * r0 * 0.58).toFixed(1)} ${A0.x.toFixed(1)} ${A0.y.toFixed(1)}`
      : `Q${(p0.x - u1.x * 1.1).toFixed(1)} ${(p0.y - u1.y * 1.1).toFixed(1)} ${A0.x.toFixed(1)} ${A0.y.toFixed(1)}`;

  return `M${A0.x.toFixed(1)} ${A0.y.toFixed(1)} ${sideA} ${endCapStr} ${sideB} ${startCapStr} Z`;
}

/** 仅生成肘部至袖口的开放描边路径，防止前置手臂在肩部与衣身产生接缝圈 */
export function buildForearmStrokePath(params: {
  p0: Point2D;
  p1: Point2D;
  p2: Point2D;
  r0: number;
  r1: number;
  r2: number;
}): string {
  const { p0, p1, p2, r0, r1, r2 } = params;
  const dx1 = p1.x - p0.x;
  const dy1 = p1.y - p0.y;
  const d1 = Math.hypot(dx1, dy1);
  const dx2 = p2.x - p1.x;
  const dy2 = p2.y - p1.y;
  const d2 = Math.hypot(dx2, dy2);
  if (d1 < 1 || d2 < 1) return '';

  const u1 = { x: dx1 / d1, y: dy1 / d1 };
  const n1 = { x: -u1.y, y: u1.x };
  const u2 = { x: dx2 / d2, y: dy2 / d2 };
  const n2 = { x: -u2.y, y: u2.x };

  const dot = clamp(u1.x * u2.x + u1.y * u2.y, -0.92, 1);
  const cross = u1.x * u2.y - u1.y * u2.x;
  const bendAngle = Math.acos(dot);

  const bx = n1.x + n2.x;
  const by = n1.y + n2.y;
  const bLen = Math.hypot(bx, by);
  const bis = bLen > 0.05 ? { x: bx / bLen, y: by / bLen } : n1;

  const A0 = { x: p0.x + n1.x * r0, y: p0.y + n1.y * r0 };
  const B0 = { x: p0.x - n1.x * r0, y: p0.y - n1.y * r0 };
  const A2 = { x: p2.x + n2.x * r2, y: p2.y + n2.y * r2 };
  const B2 = { x: p2.x - n2.x * r2, y: p2.y - n2.y * r2 };

  const startA = lerpPoint(A0, { x: p1.x + n1.x * r1, y: p1.y + n1.y * r1 }, 0.45);
  const endB = lerpPoint(B0, { x: p1.x - n1.x * r1, y: p1.y - n1.y * r1 }, 0.45);

  const fillet = Math.min(d1 * 0.34, d2 * 0.34, r1 * 1.25);
  const innerMiterScale = clamp(1 / Math.max(0.46, Math.cos(bendAngle * 0.5)), 1, 1.22);
  const outerCtrlScale = 1.06 + (1 - dot) * 0.2;

  let sideA: string;
  let sideB: string;

  if (Math.abs(cross) < 0.05 && dot > 0.96) {
    sideA = `L${A2.x.toFixed(1)} ${A2.y.toFixed(1)}`;
    sideB = `L${endB.x.toFixed(1)} ${endB.y.toFixed(1)}`;
  } else if (cross > 0) {
    const innerA = {
      x: p1.x + bis.x * (r1 * innerMiterScale),
      y: p1.y + bis.y * (r1 * innerMiterScale),
    };
    const outInB = {
      x: p1.x - u1.x * fillet - n1.x * r1,
      y: p1.y - u1.y * fillet - n1.y * r1,
    };
    const outOutB = {
      x: p1.x + u2.x * fillet - n2.x * r1,
      y: p1.y + u2.y * fillet - n2.y * r1,
    };
    const outCtrlB = {
      x: p1.x - bis.x * (r1 * outerCtrlScale),
      y: p1.y - bis.y * (r1 * outerCtrlScale),
    };
    sideA = `L${innerA.x.toFixed(1)} ${innerA.y.toFixed(1)} L${A2.x.toFixed(1)} ${A2.y.toFixed(1)}`;
    sideB = `L${outOutB.x.toFixed(1)} ${outOutB.y.toFixed(1)} Q${outCtrlB.x.toFixed(1)} ${outCtrlB.y.toFixed(1)} ${outInB.x.toFixed(1)} ${outInB.y.toFixed(1)} L${endB.x.toFixed(1)} ${endB.y.toFixed(1)}`;
  } else {
    const outInA = {
      x: p1.x - u1.x * fillet + n1.x * r1,
      y: p1.y - u1.y * fillet + n1.y * r1,
    };
    const outOutA = {
      x: p1.x + u2.x * fillet + n2.x * r1,
      y: p1.y + u2.y * fillet + n2.y * r1,
    };
    const outCtrlA = {
      x: p1.x + bis.x * (r1 * outerCtrlScale),
      y: p1.y + bis.y * (r1 * outerCtrlScale),
    };
    const innerB = {
      x: p1.x - bis.x * (r1 * innerMiterScale),
      y: p1.y - bis.y * (r1 * innerMiterScale),
    };
    sideA = `L${outInA.x.toFixed(1)} ${outInA.y.toFixed(1)} Q${outCtrlA.x.toFixed(1)} ${outCtrlA.y.toFixed(1)} ${outOutA.x.toFixed(1)} ${outOutA.y.toFixed(1)} L${A2.x.toFixed(1)} ${A2.y.toFixed(1)}`;
    sideB = `L${innerB.x.toFixed(1)} ${innerB.y.toFixed(1)} L${endB.x.toFixed(1)} ${endB.y.toFixed(1)}`;
  }

  const endCapStr = `Q${(p2.x + u2.x * 1.3).toFixed(1)} ${(p2.y + u2.y * 1.3).toFixed(1)} ${B2.x.toFixed(1)} ${B2.y.toFixed(1)}`;
  return `M${startA.x.toFixed(1)} ${startA.y.toFixed(1)} ${sideA} ${endCapStr} ${sideB}`;
}

export function renderCleanOutlinedPath(
  d: string,
  fill: string,
  ink: string,
  strokeWidth: number
): string {
  if (strokeWidth <= 0) {
    return `<path d="${d}" fill="${fill}"/>`;
  }
  const outerW = (strokeWidth * 2).toFixed(2);
  return `
    <path d="${d}" fill="none" stroke="${ink}" stroke-width="${outerW}" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="${d}" fill="${fill}"/>
  `;
}

export function renderArticulatedLimb(params: {
  p1: Point2D;
  p2: Point2D;
  p3: Point2D;
  r1: number;
  r2: number;
  r3: number;
  fill: string;
  ink: string;
  strokeWidth: number;
  startCap?: 'round' | 'flat';
  endCap?: 'cuff' | 'wrist' | 'round';
  creaseColor?: string;
}): string {
  const {
    p1: p0,
    p2: p1,
    p3: p2,
    r1: r0,
    r2: r1,
    r3: r2,
    fill,
    ink,
    strokeWidth,
    startCap = 'round',
    endCap = 'cuff',
    creaseColor,
  } = params;

  const d = buildSmoothLimbPath({ p0, p1, p2, r0, r1, r2, startCap, endCap });

  let crease = '';
  if (strokeWidth > 0 && creaseColor) {
    const v1x = p0.x - p1.x;
    const v1y = p0.y - p1.y;
    const v2x = p2.x - p1.x;
    const v2y = p2.y - p1.y;
    const l1 = Math.hypot(v1x, v1y) || 1;
    const l2 = Math.hypot(v2x, v2y) || 1;
    const dot = (v1x * v2x + v1y * v2y) / (l1 * l2);

    if (dot > -0.7) {
      const bx = v1x / l1 + v2x / l2;
      const by = v1y / l1 + v2y / l2;
      const bLen = Math.hypot(bx, by) || 1;
      const ux = bx / bLen;
      const uy = by / bLen;
      const startX = p1.x + ux * (r1 * 0.92);
      const startY = p1.y + uy * (r1 * 0.92);
      const endX = p1.x + ux * (r1 * 0.18);
      const endY = p1.y + uy * (r1 * 0.18);
      crease = `<line x1="${startX.toFixed(1)}" y1="${startY.toFixed(1)}" x2="${endX.toFixed(1)}" y2="${endY.toFixed(1)}" stroke="${creaseColor}" stroke-opacity="0.42" stroke-width="${(strokeWidth * 0.7).toFixed(2)}" stroke-linecap="round"/>`;
    }
  }

  return `
    <g>
      ${renderCleanOutlinedPath(d, fill, ink, strokeWidth)}
      ${crease}
    </g>
  `;
}

/** 将裸露腕部与手部通过两遍式描边统一融合，消除手腕横向截断线 */
export function renderSeamlessSkinLimbWithHand(params: {
  p0: Point2D;
  p1: Point2D;
  wrist: Point2D;
  r0: number;
  r1: number;
  rWrist: number;
  side: 'left' | 'right';
  gesture: ResolvedHandGesture;
  handAngle: number;
  palette: CharacterPalette;
  startCap?: 'round' | 'flat';
  creaseColor?: string;
}): string {
  const {
    p0,
    p1,
    wrist,
    r0,
    r1,
    rWrist,
    side,
    gesture,
    handAngle,
    palette,
    startCap = 'flat',
    creaseColor,
  } = params;

  const limbPath = buildSmoothLimbPath({
    p0,
    p1,
    p2: wrist,
    r0,
    r1,
    r2: rWrist,
    startCap,
    endCap: 'wrist',
  });

  const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
  const outerW = (palette.strokeWidth * 1.95).toFixed(2);
  const mirror = resolveHandMirror(side, handAngle);
  const scaleX = mirror ? -1 : 1;
  const handTransform = `translate(${wrist.x.toFixed(1)}, ${wrist.y.toFixed(1)}) rotate(${handAngle.toFixed(1)}) scale(${scaleX}, 1)`;
  const handParts = getHandGeometryParts(gesture, palette);

  let crease = '';
  if (!isFlat && creaseColor) {
    const v1x = p0.x - p1.x;
    const v1y = p0.y - p1.y;
    const v2x = wrist.x - p1.x;
    const v2y = wrist.y - p1.y;
    const l1 = Math.hypot(v1x, v1y) || 1;
    const l2 = Math.hypot(v2x, v2y) || 1;
    const dot = (v1x * v2x + v1y * v2y) / (l1 * l2);
    if (dot > -0.7) {
      const bx = v1x / l1 + v2x / l2;
      const by = v1y / l1 + v2y / l2;
      const bLen = Math.hypot(bx, by) || 1;
      const ux = bx / bLen;
      const uy = by / bLen;
      crease = `<line x1="${(p1.x + ux * (r1 * 0.88)).toFixed(1)}" y1="${(p1.y + uy * (r1 * 0.88)).toFixed(1)}" x2="${(p1.x + ux * (r1 * 0.18)).toFixed(1)}" y2="${(p1.y + uy * (r1 * 0.18)).toFixed(1)}" stroke="${creaseColor}" stroke-opacity="0.4" stroke-width="${(palette.strokeWidth * 0.68).toFixed(2)}" stroke-linecap="round"/>`;
    }
  }

  return `
    <g>
      ${
        isFlat
          ? ''
          : `<g stroke="${palette.ink}" stroke-width="${outerW}" stroke-linejoin="round" stroke-linecap="round" fill="none">
              <path d="${limbPath}"/>
              ${
                handParts.outlinePaths.length
                  ? `<g transform="${handTransform}">${handParts.outlinePaths.map((d) => `<path d="${d}"/>`).join('')}</g>`
                  : ''
              }
            </g>`
      }
      <g fill="${palette.skin}">
        <path d="${limbPath}"/>
        ${
          handParts.outlinePaths.length
            ? `<g transform="${handTransform}">${handParts.outlinePaths.map((d) => `<path d="${d}"/>`).join('')}</g>`
            : ''
        }
      </g>
      ${crease}
      ${
        !isFlat && handParts.detailPaths.length
          ? `<g transform="${handTransform}">${handParts.detailPaths.join('')}</g>`
          : ''
      }
    </g>
  `;
}

export function renderExposedWristAndHand(params: {
  side: 'left' | 'right';
  elbow: Point2D;
  wrist: Point2D;
  gesture: ResolvedHandGesture;
  handAngle: number;
  palette: CharacterPalette;
  limbScale?: number;
}): string {
  const { side, elbow, wrist, gesture, handAngle, palette, limbScale = 1 } = params;
  const pStart = lerpPoint(elbow, wrist, 0.72);
  const pMid = lerpPoint(pStart, wrist, 0.5);
  return renderSeamlessSkinLimbWithHand({
    p0: pStart,
    p1: pMid,
    wrist,
    r0: clamp(4.5 * limbScale, 4.0, 5.2),
    r1: clamp(4.3 * limbScale, 3.9, 4.9),
    rWrist: clamp(4.1 * (0.94 + (limbScale - 1) * 0.45), 3.7, 4.5),
    side,
    gesture,
    handAngle,
    palette,
    startCap: 'flat',
  });
}
