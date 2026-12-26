import type { HairLayerRenderer } from '@vectorkit/character-kit';
import {
  cheekWisps,
  hairTie,
  highlightArc,
  strandLine,
} from '../../../common/hair/helpers';

export type KoreanHairStyleId =
  | 'koreanSeeThroughLong'
  | 'koreanCommaPart'
  | 'koreanHushCut'
  | 'koreanSlickChignon';

/**
 * 韩系时尚 · 空气八字大波浪、韩剧男主逗号刘海、清冷层次 Hush Cut 与首尔慵懒低盘发
 */
export const KOREAN_HAIR_RENDERERS: Record<KoreanHairStyleId, HairLayerRenderer> = {
  koreanSeeThroughLong: {
    renderBack: (palette) => `
      <path d="M52 84 C45 108, 50 132, 46 156 C44 173, 52 186, 63 190 L137 190 C148 186, 156 173, 154 156 C150 132, 155 108, 148 84 C143 47, 124 34, 100 34 C76 34, 57 47, 52 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M56 122 C52 142, 56 164, 61 182', palette, 0.28)}
      ${strandLine('M144 122 C148 142, 144 164, 139 182', palette, 0.28)}
    `,
    renderFront: (palette) => `
      <path d="M61 88 C61 50, 79 35, 100 35 C121 35, 139 50, 139 88 C136 101, 131 112, 126 118 C128 98, 127 72, 113 61 C106 57, 102 58, 100 60 C98 58, 94 57, 87 61 C73 72, 72 98, 74 118 C69 112, 64 101, 61 88 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      <!-- 轻透韩系空气刘海 -->
      <path d="M89 57 Q90 66 92 70 M100 57 Q100 67 100 71 M111 57 Q110 66 108 70" fill="none" stroke="${palette.ink}" stroke-width="${(palette.strokeWidth * 0.8).toFixed(2)}" stroke-linecap="round"/>
      ${highlightArc('M82 46 C92 42, 108 42, 118 46', palette)}
    `,
  },

  koreanCommaPart: {
    renderFront: (palette) => {
      const sw = palette.strokeWidth;
      return `
        <!-- 韩剧男主经典逗号刘海 (Comma Bangs) -->
        <path d="M63 87 C61 53, 77 35, 102 35 C125 35, 140 53, 137 87 L133 86 C131 69, 124 60, 114 58 C110 63, 107 69, 102 72 C104 65, 103 58, 98 56 C92 61, 88 68, 84 72 C82 65, 81 60, 76 60 C70 66, 67 76, 65 86 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${strandLine('M77 60 C84 51, 93 46, 102 44', palette, 0.28)}
        ${highlightArc('M84 46 C94 42, 108 42, 118 47', palette)}
      `;
    },
  },

  koreanHushCut: {
    renderBack: (palette) => `
      <path d="M55 86 C51 112, 53 138, 61 154 C76 158, 124 158, 139 154 C147 138, 149 112, 145 86 C141 49, 122 35, 100 35 C78 35, 59 49, 55 86 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
    `,
    renderFront: (palette) => `
      <path d="M61 88 C60 51, 78 35, 100 35 C122 35, 140 51, 139 88 C137 104, 132 117, 125 123 C126 104, 125 77, 114 64 C107 59, 102 60, 100 63 C98 60, 93 59, 86 64 C75 77, 74 104, 75 123 C68 117, 63 104, 61 88 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${highlightArc('M82 46 C92 42, 108 42, 118 46', palette)}
    `,
  },

  koreanSlickChignon: {
    renderBack: (palette) => `
      <path d="M61 84 C60 104, 68 120, 84 127 L116 127 C132 120, 140 104, 139 84 C137 49, 121 36, 100 36 C79 36, 63 49, 61 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      <circle cx="100" cy="133" r="11.5" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
      ${hairTie(100, 123, 14, 4.2, 0, palette)}
    `,
    renderFront: (palette) => `
      <path d="M64 85 C63 52, 79 37, 100 37 C121 37, 137 52, 136 85 C130 66, 116 56, 100 57 C84 56, 70 66, 64 85 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${cheekWisps(palette)}
      ${highlightArc('M84 45 C93 42, 107 42, 116 45', palette)}
    `,
  },
};
