import {
  fmt,
  renderPleatedMiniSkirt,
  type GarmentBuilder,
} from '@vectorkit/character-kit';

export type JapaneseClothingId =
  | 'jpSailorUniform'
  | 'jpCampusCardigan'
  | 'jpGakuranBlazer'
  | 'jpStripedPullover';

/**
 * 日系清新 · JK 水手服百褶裙、校园 V 领针织开衫、日系学院西装与低饱和落肩棉麻卫衣
 */
export const JAPANESE_CLOTHING_GARMENTS: Record<JapaneseClothingId, GarmentBuilder> = {
  jpSailorUniform: (palette, isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const collarFill = palette.clothingPrimary;
    const shirtFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const ribbonFill = palette.mode === 'characterColor' ? palette.accessory : collarFill;
    const nHalf = 13 * metrics.neckScale;
    const lapelOut = nHalf + 18 * (metrics.shoulderHalf / 32);
    return {
      cut: 'fitted',
      shortSleeve: true,
      hasTrousers: false,
      torsoFill: shirtFill,
      sleeveFill: shirtFill,
      trouserFill: collarFill,
      skirtOverlay: isPortraitBust
        ? undefined
        : (rig, pal) => renderPleatedMiniSkirt(rig, collarFill, shirtFill, pal, false),
      details: `
        <!-- 水手服大翻领 -->
        <path d="M${fmt(100 - lapelOut)} 141 L${fmt(100 - nHalf - 2)} 140 L100 165 L${fmt(100 + nHalf + 2)} 140 L${fmt(100 + lapelOut)} 141 L${fmt(100 + lapelOut - 4)} 172 L100 165 L${fmt(100 - lapelOut + 4)} 172 Z" fill="${collarFill}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 - lapelOut + 4)} 166 L100 161 L${fmt(100 + lapelOut - 4)} 166" fill="none" stroke="${shirtFill}" stroke-width="2" stroke-linecap="round"/>
        <!-- 领结蝴蝶结 -->
        <path d="M100 164 L91 159 L92 169 Z M100 164 L109 159 L108 169 Z" fill="${ribbonFill}" stroke="${ink}" stroke-width="${(dw * 0.8).toFixed(2)}" stroke-linejoin="round"/>
        <path d="M97 167 L94 182 M103 167 L106 182" fill="none" stroke="${ribbonFill}" stroke-width="3" stroke-linecap="round"/>
      `,
    };
  },

  jpCampusCardigan: (palette, isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const cardi = palette.clothingPrimary;
    const shirtFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const tieFill = palette.mode === 'characterColor' ? palette.accessory : cardi;
    const skirtFill = palette.mode === 'characterColor' ? '#475569' : cardi;
    const nHalf = 13 * metrics.neckScale;
    return {
      cut: 'fitted',
      hasTrousers: false,
      torsoFill: cardi,
      sleeveFill: cardi,
      trouserFill: skirtFill,
      skirtOverlay: isPortraitBust
        ? undefined
        : (rig, pal) => renderPleatedMiniSkirt(rig, skirtFill, shirtFill, pal, false),
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 148 ${fmt(100 + nHalf)} 140 L100 186 Z" fill="${shirtFill}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M97 148 L103 148 L105 178 L100 184 L95 178 Z" fill="${tieFill}" stroke="${ink}" stroke-width="${(dw * 0.78).toFixed(2)}" stroke-linejoin="round"/>
        <line x1="100" y1="186" x2="100" y2="238" stroke="${ink}" stroke-width="${dw}"/>
      `,
    };
  },

  jpGakuranBlazer: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const blazer = palette.clothingPrimary;
    const shirtFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const tieFill = palette.mode === 'characterColor' ? palette.accessory : blazer;
    const nHalf = 13 * metrics.neckScale;
    const lapelOut = nHalf + 11 * (metrics.shoulderHalf / 32);
    return {
      cut: 'fitted',
      hasTrousers: true,
      trouserRise: 'regular',
      torsoFill: blazer,
      sleeveFill: blazer,
      trouserFill: palette.mode === 'characterColor' ? '#334155' : shirtFill,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 148 ${fmt(100 + nHalf)} 140 L100 178 Z" fill="${shirtFill}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M97.5 147 L102.5 147 L104 172 L100 177 L96 172 Z" fill="${tieFill}" stroke="${ink}" stroke-width="${(dw * 0.75).toFixed(2)}"/>
        <path d="M${fmt(100 - nHalf - 1)} 140 L${fmt(100 - lapelOut)} 164 L93 166 Z" fill="${blazer}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 + nHalf + 1)} 140 L${fmt(100 + lapelOut)} 164 L107 166 Z" fill="${blazer}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <line x1="100" y1="178" x2="100" y2="238" stroke="${ink}" stroke-width="${dw}"/>
      `,
    };
  },

  jpStripedPullover: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const baseFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const stripeFill = palette.clothingPrimary;
    const span = Math.max(metrics.waistHalf, metrics.shoulderHalf) + 12;
    const nHalf = 14 * metrics.neckScale;
    return {
      cut: 'fitted',
      hasTrousers: true,
      trouserRise: 'wideLeg',
      torsoFill: baseFill,
      sleeveFill: baseFill,
      trouserFill: stripeFill,
      details: `
        <!-- 盐系胸前窄条纹 + 小口袋 -->
        <line x1="${fmt(100 - span)}" y1="166" x2="${fmt(100 + span)}" y2="166" stroke="${stripeFill}" stroke-width="4.2"/>
        <line x1="${fmt(100 - span)}" y1="179" x2="${fmt(100 + span)}" y2="179" stroke="${stripeFill}" stroke-width="4.2"/>
        <path d="M${fmt(100 - nHalf)} 140 Q100 150 ${fmt(100 + nHalf)} 140" fill="none" stroke="${ink}" stroke-opacity="0.35" stroke-width="${dw}" stroke-linecap="round"/>
        <rect x="108" y="160" width="13" height="14" rx="2.5" fill="${baseFill}" stroke="${ink}" stroke-width="${(dw * 0.78).toFixed(2)}"/>
      `,
    };
  },
};
