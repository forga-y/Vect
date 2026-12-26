import {
  fmt,
  renderMamianSkirt,
  type GarmentBuilder,
} from '@vectorkit/character-kit';

export type ChineseRobeDressId =
  | 'qipaoDress'
  | 'frogButtonCoat'
  | 'songBeizi'
  | 'mamianSet'
  | 'scholarRobe';

/**
 * 中国风 · 长袍、褙子、旗袍裙与明制马面袄裙套装蓝图（clothing/robes）
 */
export const CHINESE_ROBE_DRESS_GARMENTS: Record<ChineseRobeDressId, GarmentBuilder> = {
  qipaoDress: (palette, isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const nHalf = 15 * metrics.neckScale;
    const seamX = 100 + metrics.waistHalf * 0.78;
    const midX = 100 + (seamX - 100) * 0.72;
    const coatBottom = isPortraitBust ? 232 : 330;
    const seamBottom = isPortraitBust ? 232 : 326;
    return {
      cut: 'dress',
      shortSleeve: true,
      hasTrousers: false,
      torsoFill: palette.clothingPrimary,
      sleeveFill: palette.clothingPrimary,
      trouserFill: palette.clothingSecondary,
      coatBottom,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 146 ${fmt(100 + nHalf)} 140" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <path d="M100 144 C${fmt(midX)} 150, ${fmt(seamX - 2)} 158, ${fmt(seamX)} 172 L${fmt(seamX)} ${seamBottom}" fill="none" stroke="${palette.clothingSecondary}" stroke-width="${dw * 1.9}" stroke-linecap="round"/>
        <path d="M100 144 C${fmt(midX)} 150, ${fmt(seamX - 2)} 158, ${fmt(seamX)} 172 L${fmt(seamX)} ${seamBottom}" fill="none" stroke="${ink}" stroke-width="${dw * 0.95}" stroke-linecap="round"/>
        <circle cx="${fmt(100 + (seamX - 100) * 0.32)}" cy="148" r="2.2" fill="${ink}"/>
        <circle cx="${fmt(100 + (seamX - 100) * 0.76)}" cy="157" r="2.2" fill="${ink}"/>
        <circle cx="${fmt(seamX)}" cy="169" r="2.2" fill="${ink}"/>
      `,
    };
  },

  frogButtonCoat: (palette, isPortraitBust, metrics) => {
    const coatBottom = isPortraitBust ? 232 : 318;
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const nHalf = 15 * metrics.neckScale;
    return {
      cut: 'mandarinCoat',
      hasTrousers: true,
      torsoFill: palette.clothingPrimary,
      sleeveFill: palette.clothingPrimary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : palette.clothingSecondary,
      coatBottom,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 146 ${fmt(100 + nHalf)} 140" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <line x1="100" y1="144" x2="100" y2="${coatBottom - 4}" stroke="${ink}" stroke-width="${dw}"/>
        <path d="M92 158 Q100 155 108 158" fill="none" stroke="${ink}" stroke-width="${dw * 1.15}" stroke-linecap="round"/>
        <path d="M92 178 Q100 175 108 178" fill="none" stroke="${ink}" stroke-width="${dw * 1.15}" stroke-linecap="round"/>
        <path d="M92 198 Q100 195 108 198" fill="none" stroke="${ink}" stroke-width="${dw * 1.15}" stroke-linecap="round"/>
      `,
    };
  },

  songBeizi: (palette, isPortraitBust, metrics) => {
    const coatBottom = isPortraitBust ? 232 : 318;
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const primary = palette.clothingPrimary;
    const secondary = palette.clothingSecondary;
    const innerFill = palette.mode === 'lineSketch' ? '#ffffff' : secondary;
    const camiHalf = 9 * metrics.neckScale;
    const lapelX = 12 * metrics.neckScale;
    return {
      cut: 'coat',
      hasTrousers: true,
      torsoFill: primary,
      sleeveFill: primary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : secondary,
      coatBottom,
      details: `
        <rect x="${fmt(100 - camiHalf)}" y="140" width="${fmt(camiHalf * 2)}" height="${coatBottom - 142}" fill="${innerFill}" stroke="${ink}" stroke-width="${dw}"/>
        <path d="M${fmt(100 - lapelX)} 140 L${fmt(100 - lapelX + 2)} ${coatBottom - 2}" fill="none" stroke="${secondary}" stroke-width="${dw * 2.1}"/>
        <path d="M${fmt(100 + lapelX)} 140 L${fmt(100 + lapelX - 2)} ${coatBottom - 2}" fill="none" stroke="${secondary}" stroke-width="${dw * 2.1}"/>
        <path d="M${fmt(100 - lapelX)} 140 L${fmt(100 - lapelX + 2)} ${coatBottom - 2} M${fmt(100 + lapelX)} 140 L${fmt(100 + lapelX - 2)} ${coatBottom - 2}" fill="none" stroke="${ink}" stroke-width="${dw * 0.92}"/>
        <path d="M${fmt(100 - camiHalf)} 165 L${fmt(100 + camiHalf)} 165" stroke="${ink}" stroke-width="${(dw * 0.9).toFixed(2)}" stroke-linecap="round"/>
        <circle cx="100" cy="165" r="2.2" fill="${palette.accessory}" stroke="${ink}" stroke-width="1.2"/>
      `,
    };
  },

  mamianSet: (palette, isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const topFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const skirtFill = palette.clothingPrimary;
    const trimFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    const nHalf = 15 * metrics.neckScale;
    const seamX = 100 + metrics.waistHalf * 0.72;
    const midX = 100 + (seamX - 100) * 0.52;
    const wSpan = metrics.waistHalf + 4;
    return {
      cut: 'mandarin',
      hasTrousers: false,
      torsoFill: topFill,
      sleeveFill: topFill,
      trouserFill: skirtFill,
      skirtOverlay: isPortraitBust
        ? undefined
        : (rig, pal) => renderMamianSkirt(rig, skirtFill, trimFill, pal),
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 146 ${fmt(100 + nHalf)} 140" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <path d="M100 144 C${fmt(midX)} 150, ${fmt(seamX - 2)} 158, ${fmt(seamX)} 172 L${fmt(seamX)} 218" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
        <path d="M97 148 L104 148 M${fmt(seamX - 9)} 156 L${fmt(seamX - 2)} 156" stroke="${ink}" stroke-width="${dw * 0.9}" stroke-linecap="round"/>
        ${
          isPortraitBust
            ? `<rect x="${fmt(100 - wSpan)}" y="214" width="${fmt(wSpan * 2)}" height="24" fill="${skirtFill}" stroke="${ink}" stroke-width="${dw * 0.9}"/>`
            : `<line x1="${fmt(100 - wSpan)}" y1="233" x2="${fmt(100 + wSpan)}" y2="233" stroke="${trimFill}" stroke-width="2.6" stroke-linecap="round"/>`
        }
      `,
    };
  },

  scholarRobe: (palette, isPortraitBust, metrics) => {
    const coatBottom = isPortraitBust ? 232 : 330;
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const primary = palette.clothingPrimary;
    const trim = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const nHalf = 13 * metrics.neckScale;
    const sashHalf = metrics.waistHalf + 5;
    const sashY = isPortraitBust ? 196 : 204;
    return {
      cut: 'hanfuRobe',
      hasTrousers: false,
      torsoFill: primary,
      sleeveFill: primary,
      trouserFill: primary,
      coatBottom,
      details: `
        <path d="M${fmt(100 - nHalf + 1)} 140 L100 158 L${fmt(100 + nHalf - 1)} 140 Z" fill="${trim}" stroke="${ink}" stroke-width="${dw * 0.85}" stroke-linejoin="round"/>
        <path d="M${fmt(100 - nHalf - 1)} 140 L108 178 L108 ${coatBottom - 2}" fill="none" stroke="${ink}" stroke-width="${dw * 1.1}" stroke-linecap="round"/>
        <path d="M${fmt(100 + nHalf + 1)} 140 L99 164" fill="none" stroke="${ink}" stroke-width="${dw * 1.05}" stroke-linecap="round"/>
        <rect x="${fmt(100 - sashHalf)}" y="${sashY}" width="${fmt(sashHalf * 2)}" height="7" rx="2" fill="${trim}" stroke="${ink}" stroke-width="${dw * 0.85}"/>
        <path d="M96 ${sashY + 7} L93 ${sashY + 34} M104 ${sashY + 7} L107 ${sashY + 30}" fill="none" stroke="${ink}" stroke-width="${dw * 0.85}" stroke-linecap="round"/>
      `,
    };
  },
};
