import type { HairLayerRenderer } from '@vectorkit/character-kit';
import {
  cheekWisps,
  hairTie,
  highlightArc,
  strandLine,
} from '../../../common/hair/helpers';

export type JapaneseHairStyleId =
  | 'jpNaturalBowl'
  | 'jpBreezyBob'
  | 'jpMessyLayered'
  | 'jpSideSweepLong';

/**
 * 日系清新 · 自然校园锅盖头、空气感齐肩波波头、微凌乱层次碎发与文艺低扎侧分长发
 */
export const JAPANESE_HAIR_RENDERERS: Record<JapaneseHairStyleId, HairLayerRenderer> = {
  jpNaturalBowl: {
    renderFront: (palette) => {
      const sw = palette.strokeWidth;
      return `
        <path d="M62 86 C60 54, 76 36, 100 36 C124 36, 140 54, 138 86 C135 73, 129 64, 122 60 C118 65, 113 65, 108 61 C103 66, 97 66, 92 61 C87 65, 82 65, 78 60 C71 64, 65 73, 62 86 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${strandLine('M85 48 C87 55, 88 59, 89 63', palette, 0.25)}
        ${strandLine('M114 48 C113 55, 112 59, 111 63', palette, 0.25)}
        ${highlightArc('M82 46 C92 42, 108 42, 118 46', palette)}
      `;
    },
  },

  jpBreezyBob: {
    renderBack: (palette) => `
      <path d="M58 84 C54 109, 57 128, 67 136 C79 140, 121 140, 133 136 C143 128, 146 109, 142 84 C139 49, 122 35, 100 35 C78 35, 61 49, 58 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
    `,
    renderFront: (palette) => `
      <path d="M61 86 C61 51, 79 36, 100 36 C121 36, 139 51, 139 86 C133 68, 123 58, 107 57 C103 57, 101 60, 100 62 C99 60, 97 57, 93 57 C77 58, 67 68, 61 86 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      <!-- 轻盈日系空气碎刘海 -->
      <path d="M84 56 Q85 65 87 69 M97 55 Q98 64 99 69 M104 55 Q103 64 102 69 M116 56 Q115 65 113 69" fill="none" stroke="${palette.ink}" stroke-width="${(palette.strokeWidth * 0.84).toFixed(2)}" stroke-linecap="round"/>
      ${highlightArc('M83 46 C92 42, 108 42, 117 46', palette)}
    `,
  },

  jpMessyLayered: {
    renderBack: (palette) => `
      <path d="M56 86 C52 108, 53 128, 62 138 L74 132 L126 132 L138 138 C147 128, 148 108, 144 86 C140 50, 122 36, 100 36 C78 36, 60 50, 56 86 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
    `,
    renderFront: (palette) => `
      <path d="M62 87 C60 53, 76 36, 100 36 C124 36, 140 53, 138 87 L133 88 C131 73, 126 65, 119 61 C116 68, 111 69, 105 61 C102 67, 96 68, 92 61 C86 68, 81 67, 77 61 C71 66, 67 74, 66 88 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${cheekWisps(palette)}
      ${highlightArc('M84 46 C93 42, 107 42, 116 46', palette)}
    `,
  },

  jpSideSweepLong: {
    renderBack: (palette) => `
      <path d="M58 84 C54 114, 57 144, 66 168 C80 172, 120 172, 134 168 C143 144, 146 114, 142 84 C139 49, 122 35, 100 35 C78 35, 61 49, 58 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M64 128 C63 144, 65 157, 68 165', palette)}
      ${strandLine('M136 128 C137 144, 135 157, 132 165', palette)}
      ${hairTie(100, 135, 14, 4.2, 0, palette)}
    `,
    renderFront: (palette) => `
      <path d="M62 87 C61 52, 78 36, 101 36 C123 36, 139 52, 138 87 C132 69, 121 59, 107 58 C95 58, 87 65, 76 62 C70 67, 65 75, 62 87 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M76 62 C83 54, 92 49, 102 47', palette, 0.28)}
      ${cheekWisps(palette)}
      ${highlightArc('M84 46 C94 42, 108 43, 118 47', palette)}
    `,
  },
};
