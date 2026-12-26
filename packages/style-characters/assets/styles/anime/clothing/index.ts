import {
  fmt,
  renderPleatedMiniSkirt,
  type GarmentBuilder,
} from '@vectorkit/character-kit';

export type AnimeClothingId =
  | 'animeAcademyBlazer'
  | 'animeIdolStageSet'
  | 'animeMageCoat'
  | 'animeHoodedTechJacket';

/**
 * 二次元 Anime · 纹章学院西装、偶像舞台短打百褶、幻想高领长风衣与机能连帽夹克
 */
export const ANIME_CLOTHING_GARMENTS: Record<AnimeClothingId, GarmentBuilder> = {
  animeAcademyBlazer: (palette, isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const blazer = palette.clothingPrimary;
    const shirtFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const ribbonFill = palette.mode === 'characterColor' ? palette.accessory : blazer;
    const nHalf = 13 * metrics.neckScale;
    const lapelOut = nHalf + 12 * (metrics.shoulderHalf / 32);
    return {
      cut: 'fitted',
      hasTrousers: false,
      torsoFill: blazer,
      sleeveFill: blazer,
      trouserFill: blazer,
      skirtOverlay: isPortraitBust
        ? undefined
        : (rig, pal) => renderPleatedMiniSkirt(rig, blazer, ribbonFill, pal, false),
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 148 ${fmt(100 + nHalf)} 140 L100 176 Z" fill="${shirtFill}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M100 156 L92 151 L93 161 Z M100 156 L108 151 L107 161 Z" fill="${ribbonFill}" stroke="${ink}" stroke-width="${(dw * 0.78).toFixed(2)}"/>
        <path d="M${fmt(100 - nHalf - 1)} 140 L${fmt(100 - lapelOut)} 164 L93 166 Z" fill="${blazer}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 + nHalf + 1)} 140 L${fmt(100 + lapelOut)} 164 L107 166 Z" fill="${blazer}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <!-- 学院徽章 -->
        <polygon points="113,167 117,171 115,176 111,176 109,171" fill="${ribbonFill}" stroke="${ink}" stroke-width="1"/>
        <line x1="100" y1="176" x2="100" y2="238" stroke="${ink}" stroke-width="${dw}"/>
      `,
    };
  },

  animeIdolStageSet: (palette, isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const topFill = palette.clothingPrimary;
    const trimFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const starFill = palette.mode === 'characterColor' ? palette.accessory : trimFill;
    const nHalf = 13 * metrics.neckScale;
    return {
      cut: 'crop',
      shortSleeve: true,
      hasTrousers: false,
      torsoFill: topFill,
      sleeveFill: topFill,
      trouserFill: topFill,
      skirtOverlay: isPortraitBust
        ? undefined
        : (rig, pal) => renderPleatedMiniSkirt(rig, topFill, trimFill, pal, false),
      beltOverlay: (rig, pal) => {
        if (isPortraitBust) return '';
        const cX = rig.pelvisCenter.x;
        const cY = rig.waistL.y + 4;
        return `<polygon points="${fmt(cX)},${fmt(cY - 5)} ${fmt(cX + 2.2)},${fmt(cY - 1)} ${fmt(cX + 6)},${fmt(cY - 0.5)} ${fmt(cX + 3)},${fmt(cY + 2)} ${fmt(cX + 3.8)},${fmt(cY + 6)} ${fmt(cX)},${fmt(cY + 3.8)} ${fmt(cX - 3.8)},${fmt(cY + 6)} ${fmt(cX - 3)},${fmt(cY + 2)} ${fmt(cX - 6)},${fmt(cY - 0.5)} ${fmt(cX - 2.2)},${fmt(cY - 1)}" fill="${starFill}" stroke="${pal.ink}" stroke-width="1"/>`;
      },
      details: `
        <!-- 舞台甜美荷叶边领 + 胸前星徽 -->
        <path d="M${fmt(100 - nHalf - 4)} 141 Q${fmt(100 - nHalf * 0.5)} 153 100 147 Q${fmt(100 + nHalf * 0.5)} 153 ${fmt(100 + nHalf + 4)} 141 Z" fill="${trimFill}" stroke="${ink}" stroke-width="${(dw * 0.85).toFixed(2)}"/>
        <circle cx="100" cy="154" r="3.2" fill="${starFill}" stroke="${ink}" stroke-width="1.1"/>
        <line x1="${fmt(100 - metrics.waistHalf - 2)}" y1="194" x2="${fmt(100 + metrics.waistHalf + 2)}" y2="194" stroke="${trimFill}" stroke-width="3"/>
      `,
    };
  },

  animeMageCoat: (palette, isPortraitBust, metrics) => {
    const coatBottom = isPortraitBust ? 232 : 326;
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const coatFill = palette.clothingPrimary;
    const trimFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const goldFill = palette.mode === 'characterColor' ? palette.accessory : trimFill;
    const nHalf = 15 * metrics.neckScale;
    const wSpan = metrics.waistHalf + 4;
    return {
      cut: 'mandarinCoat',
      hasTrousers: true,
      trouserRise: 'regular',
      torsoFill: coatFill,
      sleeveFill: coatFill,
      trouserFill: palette.mode === 'characterColor' ? '#1e1b4b' : trimFill,
      coatBottom,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 L100 156 L${fmt(100 + nHalf)} 140" fill="none" stroke="${goldFill}" stroke-width="2.4" stroke-linejoin="round"/>
        <line x1="100" y1="156" x2="100" y2="${coatBottom - 6}" stroke="${goldFill}" stroke-width="2.2"/>
        <line x1="100" y1="156" x2="100" y2="${coatBottom - 6}" stroke="${ink}" stroke-width="${(dw * 0.72).toFixed(2)}"/>
        <rect x="${fmt(100 - wSpan)}" y="204" width="${fmt(wSpan * 2)}" height="6.5" rx="2" fill="${goldFill}" stroke="${ink}" stroke-width="${(dw * 0.8).toFixed(2)}"/>
      `,
    };
  },

  animeHoodedTechJacket: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const jacket = palette.clothingPrimary;
    const accent = palette.mode === 'characterColor' ? palette.accessory : palette.clothingSecondary;
    const inner = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const hoodSpan = 21 * metrics.neckScale;
    const wHalf = metrics.waistHalf;
    return {
      cut: 'fitted',
      hasTrousers: true,
      trouserRise: 'wideLeg',
      torsoFill: jacket,
      sleeveFill: jacket,
      trouserFill: palette.mode === 'characterColor' ? '#18181b' : inner,
      details: `
        <!-- 机能撞色肩线与斜拉链 -->
        <path d="M${fmt(100 - hoodSpan)} 142 C${fmt(100 - hoodSpan)} 154, ${fmt(100 + hoodSpan)} 154, ${fmt(100 + hoodSpan)} 142" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
        <path d="M${fmt(100 - wHalf - 2)} 188 L${fmt(100 + wHalf + 2)} 188" stroke="${accent}" stroke-width="4.5"/>
        <line x1="100" y1="151" x2="100" y2="244" stroke="${ink}" stroke-width="${dw}"/>
        <rect x="${fmt(100 - wHalf + 3)}" y="198" width="12" height="14" rx="2" fill="${inner}" stroke="${ink}" stroke-width="${(dw * 0.78).toFixed(2)}"/>
      `,
    };
  },
};
