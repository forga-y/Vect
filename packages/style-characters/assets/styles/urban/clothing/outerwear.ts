import { fmt, type GarmentBuilder } from '@vectorkit/character-kit';

export type UrbanOuterwearId = 'trenchCoat' | 'mockNeckJacket';

/**
 * 现代都市 · 外套与风衣类蓝图（clothing/outerwear）
 */
export const URBAN_OUTERWEAR_GARMENTS: Record<UrbanOuterwearId, GarmentBuilder> = {
  trenchCoat: (palette, isPortraitBust, metrics) => {
    const coatBottom = isPortraitBust ? 232 : 318;
    const primary = palette.clothingPrimary;
    const secondary = palette.clothingSecondary;
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const nHalf = 13 * metrics.neckScale;
    const lapelOut = 14 * metrics.neckScale + 11 * (metrics.shoulderHalf / 32);
    return {
      cut: 'coat',
      hasTrousers: true,
      torsoFill: primary,
      sleeveFill: primary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : secondary,
      coatBottom,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 148 ${fmt(100 + nHalf)} 140 L100 174 Z" fill="${secondary}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 - nHalf - 1)} 140 L${fmt(100 - lapelOut)} 163 L92 165 Z" fill="${primary}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 + nHalf + 1)} 140 L${fmt(100 + lapelOut)} 163 L108 165 Z" fill="${primary}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <line x1="100" y1="174" x2="100" y2="${coatBottom - 4}" stroke="${ink}" stroke-width="${dw}"/>
      `,
    };
  },

  mockNeckJacket: (palette, _isPortraitBust, metrics) => {
    const nHalf = 16 * metrics.neckScale;
    const pOut = metrics.waistHalf - 3;
    return {
      cut: 'mandarin',
      hasTrousers: true,
      torsoFill: palette.clothingPrimary,
      sleeveFill: palette.clothingPrimary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : palette.clothingSecondary,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 146 ${fmt(100 + nHalf)} 140" fill="none" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}"/>
        <line x1="100" y1="143" x2="100" y2="244" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}"/>
        <path d="M${fmt(100 - pOut)} 166 L93 166 M107 166 L${fmt(100 + pOut)} 166" stroke="${palette.ink}" stroke-opacity="0.32" stroke-width="${(palette.detailStrokeWidth * 0.8).toFixed(2)}" stroke-linecap="round"/>
      `,
    };
  },
};
