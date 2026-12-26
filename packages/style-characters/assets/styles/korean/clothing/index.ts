import {
  fmt,
  lerpPoint,
  type GarmentBuilder,
} from '@vectorkit/character-kit';

export type KoreanClothingId =
  | 'koreanTweedCropped'
  | 'koreanOversizedBlazer'
  | 'koreanKnitVestSet'
  | 'koreanSatinShirtSlacks';

/**
 * 韩系时尚 · 财阀千金短款粗花呢、韩剧男主廓形西装、学院针织马甲叠穿与垂坠缎面衬衫阔腿裤
 */
export const KOREAN_CLOTHING_GARMENTS: Record<KoreanClothingId, GarmentBuilder> = {
  koreanTweedCropped: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const tweedFill = palette.clothingPrimary;
    const trimFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const pearlFill = palette.mode === 'characterColor' ? '#fef3c7' : trimFill;
    const nHalf = 13 * metrics.neckScale;
    const wSpan = metrics.waistHalf + 4;
    return {
      cut: 'fitted',
      hasTrousers: true,
      trouserRise: 'wideLeg',
      torsoFill: tweedFill,
      sleeveFill: tweedFill,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : trimFill,
      details: `
        <!-- 粗花呢精致滚边与珍珠排扣 -->
        <path d="M${fmt(100 - nHalf)} 140 Q100 148 ${fmt(100 + nHalf)} 140" fill="none" stroke="${trimFill}" stroke-width="3.2"/>
        <path d="M${fmt(100 - nHalf)} 140 Q100 148 ${fmt(100 + nHalf)} 140" fill="none" stroke="${ink}" stroke-width="${(dw * 0.85).toFixed(2)}"/>
        <line x1="100" y1="145" x2="100" y2="232" stroke="${trimFill}" stroke-width="3.2"/>
        <line x1="100" y1="145" x2="100" y2="232" stroke="${ink}" stroke-width="${(dw * 0.82).toFixed(2)}"/>
        <circle cx="96" cy="158" r="2.3" fill="${pearlFill}" stroke="${ink}" stroke-width="1"/>
        <circle cx="96" cy="176" r="2.3" fill="${pearlFill}" stroke="${ink}" stroke-width="1"/>
        <circle cx="96" cy="194" r="2.3" fill="${pearlFill}" stroke="${ink}" stroke-width="1"/>
        <!-- 对称翻盖口袋滚边 -->
        <rect x="${fmt(100 - wSpan + 4)}" y="196" width="13" height="11" rx="1.5" fill="${tweedFill}" stroke="${trimFill}" stroke-width="1.8"/>
        <rect x="${fmt(100 + wSpan - 17)}" y="196" width="13" height="11" rx="1.5" fill="${tweedFill}" stroke="${trimFill}" stroke-width="1.8"/>
      `,
    };
  },

  koreanOversizedBlazer: (palette, isPortraitBust, metrics) => {
    const coatBottom = isPortraitBust ? 232 : 280;
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const blazerFill = palette.clothingPrimary;
    const innerFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const nHalf = 13 * metrics.neckScale;
    const lapelOut = nHalf + 12 * (metrics.shoulderHalf / 32);
    return {
      cut: 'coat',
      hasTrousers: true,
      trouserRise: 'wideLeg',
      torsoFill: blazerFill,
      sleeveFill: blazerFill,
      trouserFill: blazerFill,
      coatBottom,
      details: `
        <!-- 韩系半高领内搭 + 廓形落肩西装翻领 -->
        <path d="M${fmt(100 - nHalf)} 140 Q100 147 ${fmt(100 + nHalf)} 140 L100 184 Z" fill="${innerFill}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 - nHalf - 1)} 140 L${fmt(100 - lapelOut)} 166 L93 169 Z" fill="${blazerFill}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 + nHalf + 1)} 140 L${fmt(100 + lapelOut)} 166 L107 169 Z" fill="${blazerFill}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <line x1="100" y1="184" x2="100" y2="${coatBottom - 4}" stroke="${ink}" stroke-width="${dw}"/>
      `,
    };
  },

  koreanKnitVestSet: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const vestFill = palette.clothingPrimary;
    const shirtFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const accent = palette.mode === 'characterColor' ? palette.accessory : vestFill;
    const nHalf = 13 * metrics.neckScale;
    const lapelOut = nHalf + 9 * (metrics.shoulderHalf / 32);
    return {
      cut: 'fitted',
      hasTrousers: true,
      trouserRise: 'wideLeg',
      torsoFill: vestFill,
      sleeveFill: shirtFill,
      trouserFill: palette.mode === 'characterColor' ? '#334155' : shirtFill,
      details: `
        <!-- 衬衫领与针织马甲叠穿 V 领撞边 -->
        <path d="M${fmt(100 - nHalf)} 140 Q100 148 ${fmt(100 + nHalf)} 140 L100 176 Z" fill="${shirtFill}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 - nHalf - 1)} 140 L${fmt(100 - lapelOut)} 157 L94 157 Z" fill="${shirtFill}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 + nHalf + 1)} 140 L${fmt(100 + lapelOut)} 157 L106 157 Z" fill="${shirtFill}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 - nHalf - 2)} 142 L100 180 L${fmt(100 + nHalf + 2)} 142" fill="none" stroke="${accent}" stroke-width="2.4" stroke-linejoin="round"/>
        <line x1="100" y1="158" x2="100" y2="176" stroke="${ink}" stroke-width="${(dw * 0.8).toFixed(2)}"/>
      `,
    };
  },

  koreanSatinShirtSlacks: (palette, isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const shirtFill = palette.clothingPrimary;
    const slackFill = palette.mode === 'characterColor' ? '#1f2937' : palette.clothingSecondary;
    const buckleFill = palette.mode === 'characterColor' ? palette.accessory : palette.clothingSecondary;
    const nHalf = 13 * metrics.neckScale;
    const lapelOut = nHalf + 12 * (metrics.shoulderHalf / 32);
    return {
      cut: 'fitted',
      hasTrousers: true,
      trouserRise: 'wideLeg',
      torsoFill: shirtFill,
      sleeveFill: shirtFill,
      trouserFill: slackFill,
      beltOverlay: (rig, pal) => {
        if (isPortraitBust) return '';
        const wL = lerpPoint(rig.waistL, rig.hipL, 0.16);
        const wR = lerpPoint(rig.waistR, rig.hipR, 0.16);
        const mx = (wL.x + wR.x) / 2;
        return `
          <rect x="${fmt(wL.x + 2)}" y="${fmt(wL.y)}" width="${fmt(wR.x - wL.x - 4)}" height="5.5" rx="1.5" fill="${pal.ink}"/>
          <rect x="${fmt(mx - 4)}" y="${fmt(wL.y - 0.5)}" width="8" height="6.5" rx="1.2" fill="${buckleFill}" stroke="${pal.ink}" stroke-width="0.9"/>
        `;
      },
      details: `
        <!-- 慵懒微敞开古巴领垂坠衬衫 -->
        <path d="M${fmt(100 - nHalf)} 140 L100 174 L${fmt(100 + nHalf)} 140 Z" fill="${palette.skin}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 - nHalf)} 140 L${fmt(100 - lapelOut)} 160 L93 162 Z" fill="${shirtFill}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 + nHalf)} 140 L${fmt(100 + lapelOut)} 160 L107 162 Z" fill="${shirtFill}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <line x1="100" y1="174" x2="100" y2="236" stroke="${ink}" stroke-width="${dw}"/>
      `,
    };
  },
};
