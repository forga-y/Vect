import {
  fmt,
  lerpPoint,
  renderAlineMidiSkirt,
  type GarmentBuilder,
} from '@vectorkit/character-kit';

export type MoriClothingId =
  | 'moriTieredDress'
  | 'moriLinenCardigan'
  | 'moriElfCapelet'
  | 'moriBotanicalOveralls';

/**
 * 森系自然 · 层叠森女布裙、苔绿针织开衫、精灵旅人斗篷与植物口袋棉麻背带裤
 */
export const MORI_CLOTHING_GARMENTS: Record<MoriClothingId, GarmentBuilder> = {
  moriTieredDress: (palette, isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const primary = palette.clothingPrimary;
    const cream = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const accent = palette.mode === 'characterColor' ? palette.accessory : cream;
    const nHalf = 14 * metrics.neckScale;
    const bibHalf = metrics.waistHalf * 0.72;
    return {
      cut: 'fitted',
      hasTrousers: false,
      torsoFill: primary,
      sleeveFill: primary,
      trouserFill: primary,
      skirtOverlay: isPortraitBust
        ? undefined
        : (rig, pal) => renderAlineMidiSkirt(rig, primary, cream, pal, true),
      details: `
        <!-- 彼得潘蕾丝花边领口 -->
        <path d="M${fmt(100 - nHalf - 2)} 141 Q${fmt(100 - nHalf * 0.55)} 155 100 148 Q${fmt(100 + nHalf * 0.55)} 155 ${fmt(100 + nHalf + 2)} 141 Z" fill="${cream}" stroke="${ink}" stroke-width="${(dw * 0.85).toFixed(2)}" stroke-linejoin="round"/>
        <!-- 围裙系带前幅 -->
        <rect x="${fmt(100 - bibHalf)}" y="160" width="${fmt(bibHalf * 2)}" height="74" rx="5" fill="${cream}" stroke="${ink}" stroke-width="${(dw * 0.82).toFixed(2)}"/>
        <circle cx="96" cy="172" r="2.1" fill="${accent}" stroke="${ink}" stroke-width="1"/>
        <circle cx="104" cy="172" r="2.1" fill="${accent}" stroke="${ink}" stroke-width="1"/>
      `,
    };
  },

  moriLinenCardigan: (palette, isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const cardi = palette.clothingPrimary;
    const blouse = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const skirtFill = palette.mode === 'characterColor' ? '#78614c' : palette.clothingSecondary;
    const nHalf = 13 * metrics.neckScale;
    return {
      cut: 'fitted',
      hasTrousers: false,
      torsoFill: cardi,
      sleeveFill: cardi,
      trouserFill: skirtFill,
      skirtOverlay: isPortraitBust
        ? undefined
        : (rig, pal) => renderAlineMidiSkirt(rig, skirtFill, blouse, pal, false),
      details: `
        <!-- 麻料内搭与开衫 V 领门襟 -->
        <path d="M${fmt(100 - nHalf)} 140 Q100 148 ${fmt(100 + nHalf)} 140 L100 198 Z" fill="${blouse}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <line x1="100" y1="198" x2="100" y2="238" stroke="${ink}" stroke-width="${dw}"/>
        <!-- 木质纽扣 -->
        <circle cx="96" cy="204" r="2.0" fill="${blouse}" stroke="${ink}" stroke-width="1"/>
        <circle cx="96" cy="218" r="2.0" fill="${blouse}" stroke="${ink}" stroke-width="1"/>
      `,
    };
  },

  moriElfCapelet: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const tunic = palette.clothingPrimary;
    const capeFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const leafGold = palette.mode === 'characterColor' ? palette.accessory : capeFill;
    const span = metrics.shoulderHalf + 11;
    const beltY = 204;
    const wSpan = metrics.waistHalf + 2;
    return {
      cut: 'fitted',
      hasTrousers: true,
      trouserRise: 'wideLeg',
      torsoFill: tunic,
      sleeveFill: tunic,
      trouserFill: palette.mode === 'characterColor' ? '#4a3d31' : capeFill,
      details: `
        <!-- 波浪叶形旅人短披肩 -->
        <path d="M${fmt(100 - span)} 141 Q${fmt(100 - span * 0.55)} 178 100 172 Q${fmt(100 + span * 0.55)} 178 ${fmt(100 + span)} 141 L${fmt(100 + 13 * metrics.neckScale)} 139 Q100 149 ${fmt(100 - 13 * metrics.neckScale)} 139 Z" fill="${capeFill}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <!-- 领口叶形扣 -->
        <ellipse cx="100" cy="153" rx="4.5" ry="3" fill="${leafGold}" stroke="${ink}" stroke-width="${(dw * 0.8).toFixed(2)}"/>
        <!-- 皮革感束腰带 -->
        <rect x="${fmt(100 - wSpan)}" y="${beltY}" width="${fmt(wSpan * 2)}" height="6.5" rx="2" fill="${leafGold}" stroke="${ink}" stroke-width="${(dw * 0.82).toFixed(2)}"/>
      `,
    };
  },

  moriBotanicalOveralls: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const overallFill = palette.clothingPrimary;
    const shirtFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const accent = palette.mode === 'characterColor' ? palette.accessory : shirtFill;
    const bibHalf = metrics.waistHalf * 0.88;
    const strapHalf = 8 * (metrics.waistHalf / 28);
    const strapLeft = 100 - bibHalf + 3;
    const strapRight = 100 + bibHalf - 3 - strapHalf;
    return {
      cut: 'fitted',
      hasTrousers: true,
      trouserRise: 'wideLeg',
      torsoFill: shirtFill,
      sleeveFill: shirtFill,
      trouserFill: overallFill,
      beltOverlay: (rig, pal) => {
        if (pal.mode !== 'characterColor') return '';
        const hipMid = lerpPoint(rig.waistL, rig.hipL, 0.3);
        return `<circle cx="${fmt(hipMid.x + 12)}" cy="${fmt(hipMid.y + 8)}" r="2.2" fill="${accent}"/>`;
      },
      details: `
        <rect x="${fmt(100 - bibHalf)}" y="167" width="${fmt(bibHalf * 2)}" height="78" rx="4" fill="${overallFill}" stroke="${ink}" stroke-width="${dw}"/>
        <rect x="${fmt(strapLeft)}" y="139" width="${fmt(strapHalf)}" height="30" fill="${overallFill}" stroke="${ink}" stroke-width="${(dw * 0.85).toFixed(2)}"/>
        <rect x="${fmt(strapRight)}" y="139" width="${fmt(strapHalf)}" height="30" fill="${overallFill}" stroke="${ink}" stroke-width="${(dw * 0.85).toFixed(2)}"/>
        <!-- 胸前植物绣花小口袋 -->
        <rect x="91" y="180" width="18" height="16" rx="3" fill="${shirtFill}" stroke="${ink}" stroke-width="${(dw * 0.78).toFixed(2)}"/>
        <path d="M100 192 Q97 186 100 183 Q103 186 100 192 Z" fill="${accent}"/>
      `,
    };
  },
};
