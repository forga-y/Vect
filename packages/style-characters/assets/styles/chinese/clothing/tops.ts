import { fmt, type GarmentBuilder } from '@vectorkit/character-kit';

export type ChineseTopId =
  | 'mandarinShirt'
  | 'songBlazer'
  | 'zenCrossTop'
  | 'inkCardigan'
  | 'cloudCollarVest'
  | 'bambooPolo'
  | 'cloudShoulderShawl';

/**
 * 中国风 · 新中式上装与宋制短衫马甲蓝图（clothing/tops）
 */
export const CHINESE_TOP_GARMENTS: Record<ChineseTopId, GarmentBuilder> = {
  mandarinShirt: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const nHalf = 15 * metrics.neckScale;
    return {
      cut: 'mandarin',
      hasTrousers: true,
      torsoFill: palette.clothingPrimary,
      sleeveFill: palette.clothingPrimary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : palette.clothingSecondary,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 146 ${fmt(100 + nHalf)} 140" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <line x1="100" y1="144" x2="100" y2="244" stroke="${ink}" stroke-width="${dw}"/>
        <path d="M94 158 L106 158 M94 176 L106 176 M94 194 L106 194" stroke="${ink}" stroke-width="${dw * 1.1}" stroke-linecap="round"/>
      `,
    };
  },

  songBlazer: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const nHalf = 13 * metrics.neckScale;
    const broochX = 100 - Math.min(20, metrics.waistHalf * 0.72);
    return {
      cut: 'fitted',
      hasTrousers: true,
      torsoFill: palette.clothingPrimary,
      sleeveFill: palette.clothingPrimary,
      trouserFill: palette.clothingPrimary,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 148 ${fmt(100 + nHalf)} 140 L100 164 Z" fill="${palette.clothingSecondary}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 - nHalf - 1)} 140 L104 178 L104 244" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <circle cx="${fmt(broochX)}" cy="162" r="3.6" fill="${palette.accessory}" stroke="${ink}" stroke-width="${dw * 0.85}"/>
      `,
    };
  },

  zenCrossTop: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const nHalf = 13 * metrics.neckScale;
    return {
      cut: 'fitted',
      shortSleeve: true,
      hasTrousers: true,
      torsoFill: palette.clothingSecondary,
      sleeveFill: palette.clothingSecondary,
      trouserFill: palette.clothingPrimary,
      details: `
        <path d="M${fmt(100 - nHalf - 1)} 140 L105 164" fill="none" stroke="${ink}" stroke-width="${dw * 1.15}" stroke-linecap="round"/>
        <path d="M${fmt(100 + nHalf + 1)} 140 L95 164" fill="none" stroke="${ink}" stroke-width="${dw * 1.15}" stroke-linecap="round"/>
      `,
    };
  },

  inkCardigan: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const nHalf = 13 * metrics.neckScale;
    return {
      cut: 'fitted',
      hasTrousers: true,
      torsoFill: palette.clothingPrimary,
      sleeveFill: palette.clothingPrimary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : palette.clothingSecondary,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 148 ${fmt(100 + nHalf)} 140 L100 198 Z" fill="${palette.clothingSecondary}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <circle cx="100" cy="176" r="2.2" fill="${ink}"/>
        <circle cx="100" cy="194" r="2.2" fill="${ink}"/>
      `,
    };
  },

  cloudCollarVest: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const primary = palette.clothingPrimary;
    const secondary = palette.clothingSecondary;
    const nHalf = 15 * metrics.neckScale;
    const topJoin = 12 * metrics.neckScale;
    const panelOut = metrics.waistHalf + 6;
    const panelIn = 11 * metrics.neckScale;
    const shX = 100 - metrics.shoulderHalf * 0.72;
    const shXR = 100 + metrics.shoulderHalf * 0.72;
    return {
      cut: 'mandarin',
      hasTrousers: true,
      torsoFill: secondary,
      sleeveFill: secondary,
      trouserFill: primary,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 146 ${fmt(100 + nHalf)} 140" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <path d="M${fmt(100 - topJoin)} 140 L${fmt(100 - panelIn)} 244 L${fmt(100 - panelOut)} 244 L${fmt(100 - panelOut)} 162 Q${fmt(shX)} 149 ${fmt(100 - topJoin)} 140 Z" fill="${primary}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 + topJoin)} 140 L${fmt(100 + panelIn)} 244 L${fmt(100 + panelOut)} 244 L${fmt(100 + panelOut)} 162 Q${fmt(shXR)} 149 ${fmt(100 + topJoin)} 140 Z" fill="${primary}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 - panelIn + 1)} 155 L${fmt(100 + panelIn - 1)} 155" stroke="${ink}" stroke-width="${(dw * 0.95).toFixed(2)}" stroke-linecap="round"/>
        <circle cx="100" cy="155" r="2.3" fill="${palette.accessory}" stroke="${ink}" stroke-width="1.3"/>
      `,
    };
  },

  bambooPolo: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const nHalf = 15 * metrics.neckScale;
    return {
      cut: 'mandarin',
      hasTrousers: true,
      torsoFill: palette.clothingPrimary,
      sleeveFill: palette.clothingPrimary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : palette.clothingSecondary,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 L100 159 L${fmt(100 + nHalf)} 140" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <line x1="100" y1="159" x2="100" y2="177" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
        <circle cx="100" cy="166" r="1.9" fill="${palette.clothingSecondary}" stroke="${ink}" stroke-width="1.2"/>
      `,
    };
  },

  cloudShoulderShawl: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const primary = palette.clothingPrimary;
    const secondary = palette.clothingSecondary;
    const cloudFill = palette.mode === 'lineSketch' ? '#ffffff' : secondary;
    const nHalf = 15 * metrics.neckScale;
    const span = Math.min(28, metrics.shoulderHalf * 0.82);
    const innerL = 100 - span * 0.36;
    const innerR = 100 + span * 0.36;
    return {
      cut: 'mandarin',
      hasTrousers: true,
      torsoFill: primary,
      sleeveFill: primary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : secondary,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 146 ${fmt(100 + nHalf)} 140" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <path d="M${fmt(100 - nHalf + 1)} 141 C${fmt(100 - span * 0.84)} 145, ${fmt(100 - span)} 153, ${fmt(100 - span * 0.94)} 160 C${fmt(100 - span * 0.72)} 163, ${fmt(innerL - 3)} 161, ${fmt(innerL)} 166 C95 172, 105 172, ${fmt(innerR)} 166 C${fmt(innerR + 3)} 161, ${fmt(100 + span * 0.72)} 163, ${fmt(100 + span * 0.94)} 160 C${fmt(100 + span)} 153, ${fmt(100 + span * 0.84)} 145, ${fmt(100 + nHalf - 1)} 141 Q100 146 ${fmt(100 - nHalf + 1)} 141 Z" fill="${cloudFill}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <circle cx="100" cy="156" r="2.5" fill="${palette.accessory}" stroke="${ink}" stroke-width="1.2"/>
        <line x1="100" y1="170" x2="100" y2="244" stroke="${ink}" stroke-opacity="0.65" stroke-width="${(dw * 0.85).toFixed(2)}"/>
      `,
    };
  },
};
