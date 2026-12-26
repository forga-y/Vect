import { escapeXml } from '@vectorkit/vector-core';
import type { CouturePropId, OutfitRenderContext } from '../../types';

/**
 * 手持道具静态模板（socket-template）
 * 严格遵循反悬空铁律：仅在 manifest 允许且对应手部可见时挂载，
 * 并以 palm 握点圆环将伞柄/扇骨/包链真正握持在手心。
 */
export interface RenderedProp {
  markup: string;
  isBackLayer: boolean;
}

function getRightHoldGripPoint(rig: OutfitRenderContext['rig']): { x: number; y: number } {
  const fx = rig.wristR.x - rig.elbowR.x;
  const fy = rig.wristR.y - rig.elbowR.y;
  const fLen = Math.hypot(fx, fy) || 1;
  const ux = fx / fLen;
  const uy = fy / fLen;
  const n2x = uy;
  const n2y = -ux;
  const handDirX = ux * 0.96 + (uy < 0 ? n2x * 0.14 : -0.14);
  const handDirY = uy * 0.96 + (uy < 0 ? n2y * 0.14 : 0.12);
  return {
    x: rig.wristR.x + handDirX * 7.2,
    y: rig.wristR.y + handDirY * 7.2,
  };
}

export function renderPropTemplate(
  id: CouturePropId,
  ctx: OutfitRenderContext
): RenderedProp {
  if (id === 'none') {
    return { markup: '', isBackLayer: false };
  }

  const { rig, palette, inkWidth, fineWidth } = ctx;
  const ink = escapeXml(palette.ink);
  const gold = escapeXml(palette.gold);
  const paper = escapeXml(palette.paperStops[0]);
  const skin = escapeXml(palette.skin);
  const sw = inkWidth.toFixed(2);
  const fine = fineWidth.toFixed(2);

  switch (id) {
    case 'foldingFan': {
      const grip = getRightHoldGripPoint(rig);
      const fx = grip.x;
      const fy = grip.y;
      return {
        isBackLayer: false,
        markup: `
          <g id="prop-folding-fan">
            <g transform="rotate(14 ${fx.toFixed(1)} ${fy.toFixed(1)})">
              <path d="M${fx.toFixed(1)} ${fy.toFixed(1)} L${(fx - 13).toFixed(1)} ${(fy - 34).toFixed(1)} Q${(fx + 14).toFixed(1)} ${(fy - 45).toFixed(1)} ${(fx + 33).toFixed(1)} ${(fy - 22).toFixed(1)} Z" fill="${paper}" stroke="${ink}" stroke-width="${fine}"/>
              <path d="M${(fx - 5).toFixed(1)} ${(fy - 18).toFixed(1)} Q${(fx + 10).toFixed(1)} ${(fy - 28).toFixed(1)} ${(fx + 22).toFixed(1)} ${(fy - 16).toFixed(1)}" fill="none" stroke="${escapeXml(palette.blossomTone)}" stroke-opacity="0.65" stroke-width="2.4" stroke-linecap="round"/>
              <line x1="${fx.toFixed(1)}" y1="${fy.toFixed(1)}" x2="${(fx + 1).toFixed(1)}" y2="${(fy - 34).toFixed(1)}" stroke="${gold}" stroke-width="0.65"/>
              <line x1="${fx.toFixed(1)}" y1="${fy.toFixed(1)}" x2="${(fx + 12).toFixed(1)}" y2="${(fy - 31).toFixed(1)}" stroke="${gold}" stroke-width="0.65"/>
              <line x1="${fx.toFixed(1)}" y1="${fy.toFixed(1)}" x2="${(fx + 22).toFixed(1)}" y2="${(fy - 26).toFixed(1)}" stroke="${gold}" stroke-width="0.65"/>
              <circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="2.1" fill="${gold}" stroke="${ink}" stroke-width="0.5"/>
            </g>
            <!-- 指尖与拇指轻捏扇柄遮盖 -->
            <path d="M${(fx - 3.6).toFixed(1)} ${(fy + 1.4).toFixed(1)} Q${(fx - 0.2).toFixed(1)} ${(fy - 2.6).toFixed(1)} ${(fx + 3.4).toFixed(1)} ${(fy + 1.0).toFixed(1)}" fill="${skin}" stroke="${ink}" stroke-width="${(inkWidth * 0.42).toFixed(2)}" stroke-linecap="round"/>
          </g>
        `,
      };
    }

    case 'silkClutch': {
      const cx = rig.wristL.x - 4;
      const cy = rig.wristL.y + 18;
      return {
        isBackLayer: false,
        markup: `
          <g id="prop-silk-clutch">
            <path d="M${(cx - 4).toFixed(1)} ${(cy - 10).toFixed(1)} Q${cx.toFixed(1)} ${(cy - 20).toFixed(1)} ${(cx + 5).toFixed(1)} ${(cy - 10).toFixed(1)}" fill="none" stroke="${gold}" stroke-width="1"/>
            <rect x="${(cx - 12).toFixed(1)}" y="${(cy - 10).toFixed(1)}" width="24" height="17" rx="3.5" fill="${escapeXml(palette.secondaryStops[0])}" stroke="${ink}" stroke-width="${fine}"/>
            <path d="M${(cx - 12).toFixed(1)} ${(cy - 6).toFixed(1)} Q${cx.toFixed(1)} ${(cy + 2).toFixed(1)} ${(cx + 12).toFixed(1)} ${(cy - 6).toFixed(1)}" fill="none" stroke="${gold}" stroke-width="0.9"/>
            <circle cx="${cx.toFixed(1)}" cy="${(cy - 1.5).toFixed(1)}" r="1.6" fill="${gold}"/>
            <path d="M${cx.toFixed(1)} ${(cy + 7).toFixed(1)} L${cx.toFixed(1)} ${(cy + 16).toFixed(1)}" stroke="${escapeXml(palette.accent)}" stroke-width="1.5" stroke-linecap="round"/>
          </g>
        `,
      };
    }

    case 'inkParasol': {
      const grip = getRightHoldGripPoint(rig);
      const gx = grip.x;
      const gy = grip.y;
      const bx = gx - 2.5;
      const by = gy + 14;
      const tx = gx + 14;
      const ty = rig.headCy - 42;
      return {
        isBackLayer: true,
        markup: `
          <g id="prop-ink-parasol">
            <line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>
            <path d="M${(tx - 58).toFixed(1)} ${(ty + 18).toFixed(1)} Q${tx.toFixed(1)} ${(ty - 26).toFixed(1)} ${(tx + 58).toFixed(1)} ${(ty + 18).toFixed(1)} Q${tx.toFixed(1)} ${(ty + 2).toFixed(1)} ${(tx - 58).toFixed(1)} ${(ty + 18).toFixed(1)} Z" fill="${paper}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
            <path d="M${(tx - 24).toFixed(1)} ${(ty + 2).toFixed(1)} Q${(tx - 6).toFixed(1)} ${(ty + 12).toFixed(1)} ${(tx + 8).toFixed(1)} ${(ty + 3).toFixed(1)}" fill="none" stroke="${escapeXml(palette.blossomTone)}" stroke-opacity="0.62" stroke-width="2.6" stroke-linecap="round"/>
            <line x1="${tx.toFixed(1)}" y1="${(ty - 4).toFixed(1)}" x2="${(tx - 34).toFixed(1)}" y2="${(ty + 14).toFixed(1)}" stroke="${ink}" stroke-opacity="0.3" stroke-width="0.65"/>
            <line x1="${tx.toFixed(1)}" y1="${(ty - 4).toFixed(1)}" x2="${(tx + 34).toFixed(1)}" y2="${(ty + 14).toFixed(1)}" stroke="${ink}" stroke-opacity="0.3" stroke-width="0.65"/>
            <line x1="${tx.toFixed(1)}" y1="${(ty - 4).toFixed(1)}" x2="${tx.toFixed(1)}" y2="${(ty + 10).toFixed(1)}" stroke="${ink}" stroke-opacity="0.3" stroke-width="0.65"/>
            <!-- 掌心扣握指节遮盖 -->
            <ellipse cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" rx="3.4" ry="2.4" fill="${skin}" stroke="${ink}" stroke-width="${(inkWidth * 0.42).toFixed(2)}"/>
          </g>
        `,
      };
    }

    default:
      return { markup: '', isBackLayer: false };
  }
}
