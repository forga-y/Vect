import type { HairLayerRenderer } from '@vectorkit/character-kit';
import {
  hairTie,
  highlightArc,
  strandLine,
} from '../../../common/hair/helpers';

export type Y2kHairStyleId =
  | 'y2kSpikySpaceBuns'
  | 'y2kButterflyClipLong'
  | 'y2kChunkyHighlightBob'
  | 'y2kFrostedSpikes';

/**
 * Y2K 千禧风 · 尖刺鸡毛丸子头、彩夹长直发、撞色挑染波波头与千禧刺猬短发
 */
export const Y2K_HAIR_RENDERERS: Record<Y2kHairStyleId, HairLayerRenderer> = {
  y2kSpikySpaceBuns: {
    renderBack: (palette) => {
      const sw = palette.strokeWidth;
      const fill = palette.hair;
      const ink = palette.ink;
      return `
        <!-- 左千禧鸡毛双丸子 + 飞翘发尾 -->
        <path d="M58 49 L44 31 L56 36 L58 20 L66 34 L77 32 L73 48 Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <circle cx="64" cy="44" r="12" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
        <!-- 右千禧鸡毛双丸子 -->
        <path d="M142 49 L156 31 L144 36 L142 20 L134 34 L123 32 L127 48 Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <circle cx="136" cy="44" r="12" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
        ${hairTie(64, 49, 15, 4.5, -24, palette)}
        ${hairTie(136, 49, 15, 4.5, 24, palette)}
      `;
    },
    renderFront: (palette) => {
      const sw = palette.strokeWidth;
      return `
        <path d="M62 86 C62 52, 79 37, 100 37 C121 37, 138 52, 138 86 C132 67, 119 57, 105 57 Q101 57 100 61 Q99 57 95 57 C81 57, 68 67, 62 86 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- 标志性 Y2K 龙须碎发 -->
        <path d="M67 74 C63 92, 65 110, 71 122 C73 108, 72 90, 71 76 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${(sw * 0.85).toFixed(2)}" stroke-linejoin="round"/>
        <path d="M133 74 C137 92, 135 110, 129 122 C127 108, 128 90, 129 76 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${(sw * 0.85).toFixed(2)}" stroke-linejoin="round"/>
        ${highlightArc('M83 46 C92 42, 108 42, 117 46', palette)}
      `;
    },
  },

  y2kButterflyClipLong: {
    renderBack: (palette) => `
      <path d="M55 83 C49 118, 49 156, 54 188 L146 188 C151 156, 151 118, 145 83 C140 47, 122 35, 100 35 C78 35, 60 47, 55 83 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M60 124 C58 148, 58 168, 60 183', palette)}
      ${strandLine('M140 124 C142 148, 142 168, 140 183', palette)}
    `,
    renderFront: (palette) => {
      const sw = palette.strokeWidth;
      const dw = palette.detailStrokeWidth;
      const clipFill = palette.mode === 'characterColor' ? palette.accessory : palette.clothingSecondary;
      return `
        <path d="M61 88 C61 50, 79 35, 100 35 C121 35, 139 50, 139 88 C134 66, 121 56, 104 56 Q101 56 100 59 Q99 56 96 56 C79 56, 66 66, 61 88 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- 千禧年金属/炫彩一字发夹 -->
        <rect x="114" y="54" width="14" height="3.8" rx="1.6" transform="rotate(18 121 56)" fill="${clipFill}" stroke="${palette.ink}" stroke-width="${(dw * 0.72).toFixed(2)}"/>
        <rect x="111" y="61" width="13" height="3.6" rx="1.5" transform="rotate(18 117 63)" fill="${clipFill}" stroke="${palette.ink}" stroke-width="${(dw * 0.72).toFixed(2)}"/>
        ${highlightArc('M82 46 C92 42, 108 42, 118 46', palette)}
      `;
    },
  },

  y2kChunkyHighlightBob: {
    renderBack: (palette) => `
      <path d="M56 84 C52 110, 56 132, 67 141 C79 145, 121 145, 133 141 C144 132, 148 110, 144 84 C140 49, 122 35, 100 35 C78 35, 60 49, 56 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
    `,
    renderFront: (palette) => {
      const sw = palette.strokeWidth;
      const streak = palette.mode === 'characterColor' ? palette.accessory : palette.clothingSecondary;
      return `
        <path d="M60 88 C60 51, 78 36, 100 36 C122 36, 140 51, 140 88 C134 69, 122 58, 105 57 Q101 57 100 60 Q99 57 95 57 C78 58, 66 69, 60 88 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- Y2K 挂耳块状撞色挑染 -->
        <path d="M64 78 C62 98, 63 118, 68 134 C72 128, 73 108, 71 76 Z" fill="${streak}" stroke="${palette.ink}" stroke-width="${(sw * 0.85).toFixed(2)}" stroke-linejoin="round"/>
        <path d="M136 78 C138 98, 137 118, 132 134 C128 128, 127 108, 129 76 Z" fill="${streak}" stroke="${palette.ink}" stroke-width="${(sw * 0.85).toFixed(2)}" stroke-linejoin="round"/>
        ${highlightArc('M82 46 C92 42, 108 42, 118 46', palette)}
      `;
    },
  },

  y2kFrostedSpikes: {
    renderFront: (palette) => {
      const sw = palette.strokeWidth;
      const tipFill = palette.mode === 'characterColor' ? palette.accessory : palette.hair;
      return `
        <path d="M64 84 L57 67 L66 57 L66 40 L80 43 L92 26 L102 36 L116 27 L122 43 L137 44 L135 61 L142 71 L136 84 C132 69, 123 60, 111 58 L100 63 L89 58 C77 60, 68 69, 64 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${
          palette.mode === 'characterColor'
            ? `<path d="M86 34 L92 26 L98 33 Z M110 34 L116 27 L120 36 Z" fill="${tipFill}"/>`
            : ''
        }
        ${highlightArc('M84 47 C94 43, 108 43, 116 47', palette)}
      `;
    },
  },
};
