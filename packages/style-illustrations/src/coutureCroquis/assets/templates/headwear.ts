import { escapeXml } from '@vectorkit/vector-core';
import type { CoutureHeadwearId, LayeredSvgOutput, OutfitRenderContext } from '../../types';

/**
 * 头饰与复古发型静态模板（socket-template）
 * 统一挂载于 rig.headCx / rig.headCy / rig.headTiltDeg，输出前后双层，确保后发位于面颈后方。
 */
export function renderHeadwearTemplate(
  id: CoutureHeadwearId,
  ctx: OutfitRenderContext
): LayeredSvgOutput {
  const { rig, palette, inkWidth, fineWidth } = ctx;
  const cx = rig.headCx;
  const cy = rig.headCy;
  const sw = inkWidth.toFixed(2);
  const fine = fineWidth.toFixed(2);
  const ink = escapeXml(palette.ink);
  const hair = escapeXml(palette.hair);
  const gold = escapeXml(palette.gold);
  const accent = escapeXml(palette.accent);
  const paper = escapeXml(palette.paperStops[0]);

  const wrap = (inner: string) =>
    `<g transform="rotate(${rig.headTiltDeg.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})">${inner}</g>`;

  switch (id) {
    case 'wideBrimHat':
      return {
        back: wrap(`
          <path d="M${cx - 56} ${cy - 4} C${cx - 48} ${cy - 34}, ${cx + 46} ${cy - 38}, ${cx + 58} ${cy - 6} C${cx + 54} ${cy + 6}, ${cx - 44} ${cy + 10}, ${cx - 56} ${cy - 4} Z" fill="${ink}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        `),
        front: wrap(`
          <path d="M${cx - 14} ${cy - 10} C${cx - 14} ${cy - 24}, ${cx + 14} ${cy - 24}, ${cx + 14} ${cy - 10} C${cx + 8} ${cy - 16}, ${cx - 8} ${cy - 16}, ${cx - 14} ${cy - 10} Z" fill="${hair}"/>
          <path d="M${cx - 55} ${cy - 7} C${cx - 44} ${cy - 32}, ${cx + 42} ${cy - 35}, ${cx + 56} ${cy - 9} C${cx + 28} ${cy - 2}, ${cx - 28} ${cy + 1}, ${cx - 55} ${cy - 7} Z" fill="${ink}" stroke="${ink}" stroke-width="${fine}"/>
          <path d="M${cx - 22} ${cy - 22} C${cx - 4} ${cy - 28}, ${cx + 20} ${cy - 26}, ${cx + 34} ${cy - 15}" fill="none" stroke="${paper}" stroke-opacity="0.35" stroke-width="1.4" stroke-linecap="round"/>
          <path d="M${cx + 16} ${cy - 7} Q${cx + 19} ${cy + 2} ${cx + 16} ${cy + 10}" fill="none" stroke="${gold}" stroke-width="0.9"/>
          <circle cx="${cx + 16}" cy="${cy + 11.5}" r="2.2" fill="${paper}" stroke="${ink}" stroke-width="0.6"/>
        `),
      };

    case 'waveBob':
      return {
        back: wrap(`
          <path d="M${cx - 16} ${cy - 10} C${cx - 26} ${cy + 6}, ${cx - 28} ${cy + 22}, ${cx - 14} ${cy + 26} C${cx} ${cy + 28}, ${cx + 18} ${cy + 26}, ${cx + 24} ${cy + 14} C${cx + 26} ${cy - 4}, ${cx + 18} ${cy - 26}, ${cx} ${cy - 26} C${cx - 12} ${cy - 26}, ${cx - 16} ${cy - 18}, ${cx - 16} ${cy - 10} Z" fill="${hair}" stroke="${ink}" stroke-width="${fine}"/>
        `),
        front: wrap(`
          <path d="M${cx - 15} ${cy - 6} C${cx - 14} ${cy - 22}, ${cx + 10} ${cy - 25}, ${cx + 16} ${cy - 10} C${cx + 10} ${cy - 16}, ${cx + 2} ${cy - 14}, ${cx - 2} ${cy - 10} C${cx - 8} ${cy - 6}, ${cx - 12} ${cy - 12}, ${cx - 15} ${cy - 6} Z" fill="${hair}"/>
          <path d="M${cx - 10} ${cy - 18} Q${cx + 2} ${cy - 22} ${cx + 11} ${cy - 14}" fill="none" stroke="${paper}" stroke-opacity="0.28" stroke-width="1" stroke-linecap="round"/>
          <circle cx="${cx + 14.5}" cy="${cy + 6}" r="1.4" fill="${gold}"/>
          <path d="M${cx + 14.5} ${cy + 7.5} L${cx + 14.5} ${cy + 15}" stroke="${gold}" stroke-width="0.7"/>
          <circle cx="${cx + 14.5}" cy="${cy + 16.5}" r="2.1" fill="${paper}" stroke="${ink}" stroke-width="0.5"/>
        `),
      };

    case 'sideUpdo':
      return {
        back: wrap(`
          <ellipse cx="${cx + 15}" cy="${cy - 8}" rx="10" ry="12" transform="rotate(18 ${cx + 15} ${cy - 8})" fill="${hair}" stroke="${ink}" stroke-width="${fine}"/>
          <path d="M${cx - 15} ${cy - 2} C${cx - 18} ${cy - 24}, ${cx + 14} ${cy - 28}, ${cx + 18} ${cy - 4}" fill="${hair}"/>
        `),
        front: wrap(`
          <path d="M${cx - 14.5} ${cy - 4} C${cx - 12} ${cy - 20}, ${cx + 8} ${cy - 22}, ${cx + 14.5} ${cy - 6} C${cx + 6} ${cy - 12}, ${cx - 4} ${cy - 12}, ${cx - 14.5} ${cy - 4} Z" fill="${hair}"/>
          <path d="M${cx - 8} ${cy - 16} Q${cx + 2} ${cy - 20} ${cx + 10} ${cy - 13}" fill="none" stroke="${paper}" stroke-opacity="0.32" stroke-width="1"/>
          <line x1="${cx + 6}" y1="${cy - 18}" x2="${cx + 28}" y2="${cy - 2}" stroke="${gold}" stroke-width="1.4" stroke-linecap="round"/>
          <circle cx="${cx + 28}" cy="${cy - 2}" r="2.4" fill="${accent}" stroke="${ink}" stroke-width="0.5"/>
        `),
      };

    case 'bobGinger':
      return {
        back: wrap(`
          <path d="M${cx - 19} ${cy + 2} C${cx - 24} ${cy - 18}, ${cx - 10} ${cy - 28}, ${cx} ${cy - 28} C${cx + 14} ${cy - 28}, ${cx + 24} ${cy - 16}, ${cx + 21} ${cy + 4} C${cx + 18} ${cy + 14}, ${cx + 12} ${cy + 16}, ${cx + 8} ${cy + 12} L${cx - 10} ${cy + 12} C${cx - 16} ${cy + 15}, ${cx - 20} ${cy + 10}, ${cx - 19} ${cy + 2} Z" fill="#d45d2a" stroke="#7c2d12" stroke-width="${fine}"/>
        `),
        front: wrap(`
          <path d="M${cx - 16} ${cy - 4} C${cx - 16} ${cy - 20}, ${cx + 14} ${cy - 24}, ${cx + 16} ${cy - 6} C${cx + 8} ${cy - 13}, ${cx - 2} ${cy - 13}, ${cx - 16} ${cy - 4} Z" fill="#e06732"/>
          <path d="M${cx - 10} ${cy - 16} Q${cx + 2} ${cy - 20} ${cx + 11} ${cy - 13}" fill="none" stroke="#fed7aa" stroke-opacity="0.5" stroke-width="1.2" stroke-linecap="round"/>
          <path d="M${cx - 15} ${cy - 2} Q${cx - 16} ${cy + 8} ${cx - 10} ${cy + 12}" fill="none" stroke="#9a3412" stroke-opacity="0.5" stroke-width="0.9"/>
        `),
      };

    case 'hairpinChignon':
      return {
        back: wrap(`
          <path d="M${cx - 14} ${cy - 8} C${cx - 24} ${cy - 26}, ${cx - 6} ${cy - 40}, ${cx + 6} ${cy - 36} C${cx + 20} ${cy - 32}, ${cx + 22} ${cy - 16}, ${cx + 14} ${cy - 6} Z" fill="${hair}" stroke="${ink}" stroke-width="${fine}"/>
          <line x1="${cx - 24}" y1="${cy - 26}" x2="${cx + 26}" y2="${cy - 18}" stroke="${gold}" stroke-width="1.5" stroke-linecap="round"/>
          <circle cx="${cx + 27}" cy="${cy - 18}" r="2.8" fill="${paper}" stroke="${gold}" stroke-width="0.8"/>
          <path d="M${cx + 27} ${cy - 15} Q${cx + 29} ${cy - 2} ${cx + 26} ${cy + 6}" fill="none" stroke="${gold}" stroke-width="0.75"/>
          <circle cx="${cx + 26}" cy="${cy + 7.5}" r="1.8" fill="${accent}"/>
        `),
        front: wrap(`
          <path d="M${cx - 14.5} ${cy - 4} C${cx - 12} ${cy - 20}, ${cx + 12} ${cy - 22}, ${cx + 14.5} ${cy - 4} C${cx + 6} ${cy - 14}, ${cx - 6} ${cy - 14}, ${cx - 14.5} ${cy - 4} Z" fill="${hair}"/>
          <circle cx="${cx - 6}" cy="${cy - 24}" r="2.4" fill="${escapeXml(palette.blossomTone)}" stroke="${ink}" stroke-width="0.5"/>
          <circle cx="${cx - 1}" cy="${cy - 26}" r="2" fill="${paper}" stroke="${ink}" stroke-width="0.5"/>
        `),
      };

    case 'pearlHeadband':
    default: {
      const pearls = Array.from({ length: 7 }, (_, i) => {
        const t = i / 6;
        const px = cx - 12 + t * 24;
        const py = cy - 16 - Math.sin(t * Math.PI) * 5;
        return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(i === 3 ? 2.4 : 1.7).toFixed(1)}" fill="${paper}" stroke="${gold}" stroke-width="0.6"/>`;
      }).join('');
      return {
        back: wrap(`
          <path d="M${cx - 15} ${cy - 4} C${cx - 22} ${cy - 24}, ${cx + 22} ${cy - 24}, ${cx + 15} ${cy - 4} C${cx + 22} ${cy + 14}, ${cx + 16} ${cy + 28}, ${cx + 10} ${cy + 24} L${cx - 10} ${cy + 24} C${cx - 16} ${cy + 28}, ${cx - 22} ${cy + 14}, ${cx - 15} ${cy - 4} Z" fill="${hair}" stroke="${ink}" stroke-width="${fine}"/>
        `),
        front: wrap(`
          <path d="M${cx - 14.5} ${cy - 6} C${cx - 10} ${cy - 20}, ${cx + 10} ${cy - 20}, ${cx + 14.5} ${cy - 6} C${cx + 6} ${cy - 13}, ${cx - 6} ${cy - 13}, ${cx - 14.5} ${cy - 6} Z" fill="${hair}"/>
          ${pearls}
        `),
      };
    }
  }
}
