import {
  fmt,
  lerpPoint,
  renderPleatedMiniSkirt,
  type GarmentBuilder,
} from '@vectorkit/character-kit';

export type Y2kClothingId =
  | 'y2kBabyTeeCargo'
  | 'y2kCroppedZipPleated'
  | 'y2kHalterDenim'
  | 'y2kTracksuitSet';

/**
 * Y2K 千禧风 · 辣妹短款 Baby Tee+低腰工装裤、短拉链卫衣+低腰百褶、挂脖牛仔喇叭裤与千禧条纹运动套装
 */
export const Y2K_CLOTHING_GARMENTS: Record<Y2kClothingId, GarmentBuilder> = {
  y2kBabyTeeCargo: (palette, isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const teeFill = palette.clothingPrimary;
    const cargoFill = palette.mode === 'characterColor' ? '#3f4a3c' : palette.clothingSecondary;
    const metalFill = palette.mode === 'characterColor' ? palette.accessory : palette.clothingSecondary;
    const nHalf = 14 * metrics.neckScale;
    return {
      cut: 'crop',
      shortSleeve: true,
      hasTrousers: true,
      trouserRise: 'lowRise',
      torsoFill: teeFill,
      sleeveFill: teeFill,
      trouserFill: cargoFill,
      beltOverlay: (rig, pal) => {
        if (isPortraitBust) return '';
        const bL = lerpPoint(rig.waistL, rig.hipL, 0.62);
        const bR = lerpPoint(rig.waistR, rig.hipR, 0.62);
        const midX = (bL.x + bR.x) / 2;
        const midY = (bL.y + bR.y) / 2;
        return `
          <!-- Y2K 低腰金属链条腰带 -->
          <path d="M${fmt(bL.x + 2)} ${fmt(bL.y + 1)} Q${fmt(midX)} ${fmt(midY + 8)} ${fmt(bR.x - 2)} ${fmt(bR.y + 1)}" fill="none" stroke="${metalFill}" stroke-width="2.8" stroke-dasharray="3 2" stroke-linecap="round"/>
          <circle cx="${fmt(midX)}" cy="${fmt(midY + 5)}" r="3.2" fill="${metalFill}" stroke="${pal.ink}" stroke-width="1"/>
        `;
      },
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 151 ${fmt(100 + nHalf)} 140" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
        <!-- 胸前 Y2K 千禧星徽印花 -->
        <polygon points="100,158 102.5,163 108,163.5 104,167 105,172.5 100,169.5 95,172.5 96,167 92,163.5 97.5,163" fill="${metalFill}" stroke="${ink}" stroke-width="1"/>
      `,
    };
  },

  y2kCroppedZipPleated: (palette, isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const hoodieFill = palette.clothingPrimary;
    const trimFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const metalFill = palette.mode === 'characterColor' ? palette.accessory : trimFill;
    const hoodSpan = 20 * metrics.neckScale;
    return {
      cut: 'crop',
      hasTrousers: false,
      torsoFill: hoodieFill,
      sleeveFill: hoodieFill,
      trouserFill: hoodieFill,
      skirtOverlay: isPortraitBust
        ? undefined
        : (rig, pal) => renderPleatedMiniSkirt(rig, trimFill, hoodieFill, pal, true),
      beltOverlay: (rig, pal) => {
        if (isPortraitBust) return '';
        const bL = lerpPoint(rig.waistL, rig.hipL, 0.45);
        const bR = lerpPoint(rig.waistR, rig.hipR, 0.45);
        return `
          <rect x="${fmt((bL.x + bR.x) / 2 - 4.5)}" y="${fmt(bL.y - 1)}" width="9" height="6.5" rx="1.5" fill="${metalFill}" stroke="${pal.ink}" stroke-width="1.1"/>
        `;
      },
      details: `
        <path d="M${fmt(100 - hoodSpan)} 141 C${fmt(100 - hoodSpan)} 153, ${fmt(100 + hoodSpan)} 153, ${fmt(100 + hoodSpan)} 141" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <line x1="100" y1="148" x2="100" y2="196" stroke="${metalFill}" stroke-width="2.4"/>
        <circle cx="100" cy="158" r="2.2" fill="${metalFill}" stroke="${ink}" stroke-width="0.9"/>
      `,
    };
  },

  y2kHalterDenim: (palette, isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const topFill = palette.clothingPrimary;
    const denimFill = palette.mode === 'characterColor' ? '#2563eb' : palette.clothingSecondary;
    const buckleFill = palette.mode === 'characterColor' ? palette.accessory : palette.clothingSecondary;
    const strapX = 11 * metrics.neckScale;
    return {
      cut: 'crop',
      shortSleeve: true,
      hasTrousers: true,
      trouserRise: 'lowRise',
      torsoFill: topFill,
      sleeveFill: palette.skin,
      trouserFill: denimFill,
      beltOverlay: (rig, pal) => {
        if (isPortraitBust) return '';
        const bL = lerpPoint(rig.waistL, rig.hipL, 0.62);
        const bR = lerpPoint(rig.waistR, rig.hipR, 0.62);
        const mx = (bL.x + bR.x) / 2;
        return `
          <rect x="${fmt(bL.x + 1)}" y="${fmt(bL.y)}" width="${fmt(bR.x - bL.x - 2)}" height="6" rx="1.5" fill="${pal.ink}" stroke="${pal.ink}" stroke-width="0.8"/>
          <rect x="${fmt(mx - 5)}" y="${fmt(bL.y - 0.5)}" width="10" height="7" rx="2" fill="${buckleFill}" stroke="${pal.ink}" stroke-width="1"/>
        `;
      },
      details: `
        <path d="M${fmt(100 - strapX)} 140 L94 156 L106 156 L${fmt(100 + strapX)} 140" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <line x1="${fmt(100 - metrics.waistHalf - 2)}" y1="168" x2="${fmt(100 + metrics.waistHalf + 2)}" y2="168" stroke="${buckleFill}" stroke-width="2.4"/>
      `,
    };
  },

  y2kTracksuitSet: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const trackFill = palette.clothingPrimary;
    const stripeFill = palette.mode === 'characterColor' ? palette.accessory : palette.clothingSecondary;
    const collarHalf = 15 * metrics.neckScale;
    return {
      cut: 'mandarin',
      hasTrousers: true,
      trouserRise: 'wideLeg',
      torsoFill: trackFill,
      sleeveFill: trackFill,
      trouserFill: trackFill,
      details: `
        <!-- 复古立领拼色拉链运动外套 -->
        <rect x="${fmt(100 - collarHalf)}" y="132" width="${fmt(collarHalf * 2)}" height="12" rx="4" fill="${trackFill}" stroke="${ink}" stroke-width="${dw}"/>
        <line x1="100" y1="138" x2="100" y2="244" stroke="${stripeFill}" stroke-width="2.8"/>
        <line x1="${fmt(100 - metrics.waistHalf + 2)}" y1="164" x2="${fmt(100 - metrics.waistHalf + 2)}" y2="236" stroke="${stripeFill}" stroke-width="2.4"/>
        <line x1="${fmt(100 + metrics.waistHalf - 2)}" y1="164" x2="${fmt(100 + metrics.waistHalf - 2)}" y2="236" stroke="${stripeFill}" stroke-width="2.4"/>
      `,
    };
  },
};
