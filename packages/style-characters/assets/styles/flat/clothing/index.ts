import {
  fmt,
  type CharacterPalette,
  type GarmentBuilder,
} from '@vectorkit/character-kit';

export type FlatClothingId =
  | 'flatColorBlockCoat'
  | 'flatGeoSweater'
  | 'flatModDress'
  | 'flatStudioJumpsuit';

function strokeIfNotFlat(palette: CharacterPalette, mult = 1): string {
  if (palette.outlineMode === 'none' || palette.strokeWidth <= 0) return '';
  return ` stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * mult).toFixed(2)}" stroke-linejoin="round"`;
}

/**
 * 扁平插画 · 无描边纯色块几何大衣、包豪斯斜切毛衣、几何口袋 A 字裙与极简连体工装
 */
export const FLAT_CLOTHING_GARMENTS: Record<FlatClothingId, GarmentBuilder> = {
  flatColorBlockCoat: (palette, isPortraitBust, metrics) => {
    const coatBottom = isPortraitBust ? 232 : 316;
    const coatFill = palette.clothingPrimary;
    const blockFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const accent = palette.mode === 'characterColor' ? palette.accessory : blockFill;
    const nHalf = 13 * metrics.neckScale;
    const wSpan = metrics.waistHalf + 12;
    return {
      cut: 'coat',
      hasTrousers: true,
      trouserRise: 'wideLeg',
      torsoFill: coatFill,
      sleeveFill: coatFill,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : blockFill,
      coatBottom,
      details: `
        <!-- 不对称色块拼贴大衣前襟 -->
        <rect x="100" y="140" width="${fmt(wSpan)}" height="${coatBottom - 138}" fill="${blockFill}"${strokeIfNotFlat(palette, 0.9)}/>
        <path d="M${fmt(100 - nHalf)} 140 L100 166 L${fmt(100 + nHalf)} 140 Z" fill="${accent}"${strokeIfNotFlat(palette, 0.85)}/>
        <circle cx="88" cy="186" r="3.5" fill="${accent}"${strokeIfNotFlat(palette, 0.8)}/>
        <circle cx="88" cy="204" r="3.5" fill="${accent}"${strokeIfNotFlat(palette, 0.8)}/>
      `,
    };
  },

  flatGeoSweater: (palette, _isPortraitBust, metrics) => {
    const primary = palette.clothingPrimary;
    const blockFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const accent = palette.mode === 'characterColor' ? palette.accessory : blockFill;
    const span = Math.max(metrics.waistHalf, metrics.shoulderHalf) + 12;
    return {
      cut: 'fitted',
      hasTrousers: true,
      trouserRise: 'wideLeg',
      torsoFill: primary,
      sleeveFill: primary,
      trouserFill: blockFill,
      details: `
        <!-- 包豪斯几何斜切拼色块 -->
        <polygon points="${fmt(100 - span)},168 ${fmt(100 + span)},148 ${fmt(100 + span)},246 ${fmt(100 - span)},246" fill="${blockFill}"${strokeIfNotFlat(palette, 0.85)}/>
        <circle cx="110" cy="176" r="10" fill="${accent}"${strokeIfNotFlat(palette, 0.85)}/>
      `,
    };
  },

  flatModDress: (palette, isPortraitBust, metrics) => {
    const coatBottom = isPortraitBust ? 232 : 326;
    const dressFill = palette.clothingPrimary;
    const blockFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const accent = palette.mode === 'characterColor' ? palette.accessory : blockFill;
    const nHalf = 14 * metrics.neckScale;
    const span = metrics.waistHalf + 12;
    return {
      cut: 'dress',
      shortSleeve: true,
      hasTrousers: false,
      torsoFill: dressFill,
      sleeveFill: dressFill,
      trouserFill: dressFill,
      coatBottom,
      details: `
        <path d="M${fmt(100 - nHalf - 2)} 140 Q100 156 ${fmt(100 + nHalf + 2)} 140 Z" fill="${blockFill}"${strokeIfNotFlat(palette, 0.85)}/>
        <rect x="${fmt(100 - span)}" y="198" width="${fmt(span * 2)}" height="16" fill="${accent}"${strokeIfNotFlat(palette, 0.8)}/>
        <path d="M108 214 A10 10 0 0 1 128 214 Z" fill="${blockFill}"${strokeIfNotFlat(palette, 0.8)}/>
      `,
    };
  },

  flatStudioJumpsuit: (palette, _isPortraitBust, metrics) => {
    const suitFill = palette.clothingPrimary;
    const blockFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const accent = palette.mode === 'characterColor' ? palette.accessory : blockFill;
    const nHalf = 13 * metrics.neckScale;
    const wSpan = metrics.waistHalf + 3;
    return {
      cut: 'fitted',
      hasTrousers: true,
      trouserRise: 'wideLeg',
      torsoFill: suitFill,
      sleeveFill: suitFill,
      trouserFill: suitFill,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 L100 162 L${fmt(100 + nHalf)} 140 Z" fill="${blockFill}"${strokeIfNotFlat(palette, 0.8)}/>
        <rect x="82" y="166" width="12" height="14" rx="2" fill="${blockFill}"${strokeIfNotFlat(palette, 0.8)}/>
        <rect x="${fmt(100 - wSpan)}" y="203" width="${fmt(wSpan * 2)}" height="7" fill="${accent}"${strokeIfNotFlat(palette, 0.8)}/>
      `,
    };
  },
};
