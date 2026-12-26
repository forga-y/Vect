import type { HairLayerRenderer } from '@vectorkit/character-kit';
import {
  cheekWisps,
  hairTie,
  highlightArc,
  strandLine,
} from '../../../common/hair/helpers';

export type MoriHairStyleId =
  | 'moriForestWaves'
  | 'moriTwinBraids'
  | 'moriElfHalfUp'
  | 'moriFluffyBob';

/**
 * 森系自然 · 植物系灵动长卷、双编发、精灵半束发与空气蘑菇短发
 */
export const MORI_HAIR_RENDERERS: Record<MoriHairStyleId, HairLayerRenderer> = {
  moriForestWaves: {
    renderBack: (palette) => {
      const sw = palette.strokeWidth;
      return `
        <path d="M51 84 C43 108, 49 131, 44 155 C41 174, 50 189, 64 193 C84 196, 116 196, 136 193 C150 189, 159 174, 156 155 C151 131, 157 108, 149 84 C144 47, 125 34, 100 34 C75 34, 56 47, 51 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${strandLine('M55 118 C49 138, 54 162, 60 182', palette, 0.34)}
        ${strandLine('M145 118 C151 138, 146 162, 140 182', palette, 0.34)}
        ${strandLine('M70 156 C78 168, 84 180, 88 189', palette, 0.24)}
      `;
    },
    renderFront: (palette) => {
      const sw = palette.strokeWidth;
      const dw = palette.detailStrokeWidth;
      const leafFill = palette.mode === 'characterColor' ? palette.accessory : palette.clothingSecondary;
      return `
        <path d="M60 88 C60 50, 78 35, 100 35 C122 35, 140 50, 140 88 C135 72, 127 62, 114 60 C107 59, 103 63, 100 66 C97 63, 93 59, 86 60 C73 62, 65 72, 60 88 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M65 88 C63 102, 64 114, 68 122 C71 112, 72 99, 71 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${(sw * 0.88).toFixed(2)}" stroke-linejoin="round"/>
        <path d="M135 88 C137 102, 136 114, 132 122 C129 112, 128 99, 129 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${(sw * 0.88).toFixed(2)}" stroke-linejoin="round"/>
        <!-- 侧边小叶饰与丝带 -->
        <path d="M126 51 C132 45, 138 48, 135 55 C132 58, 126 56, 126 51 Z" fill="${leafFill}" stroke="${palette.ink}" stroke-width="${(dw * 0.8).toFixed(2)}"/>
        <path d="M124 53 C119 49, 117 55, 123 58 Z" fill="${leafFill}" stroke="${palette.ink}" stroke-width="${(dw * 0.78).toFixed(2)}"/>
        ${cheekWisps(palette)}
        ${highlightArc('M82 46 C92 42, 108 42, 118 46', palette)}
      `;
    },
  },

  moriTwinBraids: {
    renderBack: (palette) => `
      <path d="M58 84 C55 104, 59 121, 69 129 L131 129 C141 121, 145 104, 142 84 C139 49, 122 36, 100 36 C78 36, 61 49, 58 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
    `,
    renderFront: (palette) => {
      const sw = palette.strokeWidth;
      const fill = palette.hair;
      const ink = palette.ink;
      const bsw = (sw * 0.9).toFixed(2);
      return `
        <path d="M61 86 C61 51, 79 36, 100 36 C121 36, 139 51, 139 86 C133 68, 122 59, 107 58 C103 58, 101 61, 100 63 C99 61, 97 58, 93 58 C78 59, 67 68, 61 86 Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- 左侧低双麻花辫 -->
        <g>
          <ellipse cx="64" cy="112" rx="5.6" ry="6.4" transform="rotate(-12 64 112)" fill="${fill}" stroke="${ink}" stroke-width="${bsw}"/>
          <ellipse cx="66" cy="123" rx="5.3" ry="6.0" transform="rotate(10 66 123)" fill="${fill}" stroke="${ink}" stroke-width="${bsw}"/>
          <ellipse cx="64" cy="134" rx="4.9" ry="5.6" transform="rotate(-8 64 134)" fill="${fill}" stroke="${ink}" stroke-width="${bsw}"/>
          <ellipse cx="66" cy="144" rx="4.4" ry="5.1" transform="rotate(8 66 144)" fill="${fill}" stroke="${ink}" stroke-width="${bsw}"/>
          <path d="M62 152 C63 160, 68 164, 70 159 C71 154, 69 150, 67 149 Z" fill="${fill}" stroke="${ink}" stroke-width="${bsw}" stroke-linejoin="round"/>
          ${hairTie(66, 150, 10, 4, 5, palette)}
        </g>
        <!-- 右侧低双麻花辫 -->
        <g>
          <ellipse cx="136" cy="112" rx="5.6" ry="6.4" transform="rotate(12 136 112)" fill="${fill}" stroke="${ink}" stroke-width="${bsw}"/>
          <ellipse cx="134" cy="123" rx="5.3" ry="6.0" transform="rotate(-10 134 123)" fill="${fill}" stroke="${ink}" stroke-width="${bsw}"/>
          <ellipse cx="136" cy="134" rx="4.9" ry="5.6" transform="rotate(8 136 134)" fill="${fill}" stroke="${ink}" stroke-width="${bsw}"/>
          <ellipse cx="134" cy="144" rx="4.4" ry="5.1" transform="rotate(-8 134 144)" fill="${fill}" stroke="${ink}" stroke-width="${bsw}"/>
          <path d="M138 152 C137 160, 132 164, 130 159 C129 154, 131 150, 133 149 Z" fill="${fill}" stroke="${ink}" stroke-width="${bsw}" stroke-linejoin="round"/>
          ${hairTie(134, 150, 10, 4, -5, palette)}
        </g>
        ${cheekWisps(palette)}
        ${highlightArc('M83 46 C92 42, 108 42, 117 46', palette)}
      `;
    },
  },

  moriElfHalfUp: {
    renderBack: (palette) => `
      <path d="M54 83 C49 116, 51 152, 57 184 C75 188, 125 188, 143 184 C149 152, 151 116, 146 83 C141 48, 123 35, 100 35 C77 35, 59 48, 54 83 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M60 124 C57 146, 58 166, 61 180', palette, 0.3)}
      ${strandLine('M140 124 C143 146, 142 166, 139 180', palette, 0.3)}
    `,
    renderFront: (palette) => {
      const sw = palette.strokeWidth;
      // 耳侧留出精灵尖耳透出空间
      return `
        <path d="M62 82 C62 50, 79 35, 100 35 C121 35, 138 50, 138 82 L134 78 C129 63, 117 56, 105 56 Q101 56 100 60 Q99 56 95 56 C83 56, 71 63, 66 78 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M65 96 C64 114, 65 130, 69 144 C72 132, 72 114, 70 96 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${(sw * 0.85).toFixed(2)}" stroke-linejoin="round"/>
        <path d="M135 96 C136 114, 135 130, 131 144 C128 132, 128 114, 130 96 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${(sw * 0.85).toFixed(2)}" stroke-linejoin="round"/>
        ${cheekWisps(palette)}
        ${highlightArc('M83 45 C92 41, 108 41, 117 45', palette)}
      `;
    },
  },

  moriFluffyBob: {
    renderBack: (palette) => `
      <path d="M55 84 C49 109, 53 130, 66 138 C79 143, 121 143, 134 138 C147 130, 151 109, 145 84 C140 48, 123 34, 100 34 C77 34, 60 48, 55 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
    `,
    renderFront: (palette) => `
      <path d="M59 87 C56 64, 69 40, 92 35 C106 33, 126 37, 136 52 C143 62, 143 76, 141 87 C135 72, 128 65, 119 63 C114 67, 108 64, 102 60 C96 65, 89 67, 82 62 C73 66, 65 73, 59 87 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M74 60 C82 50, 92 45, 101 44', palette, 0.24)}
      ${highlightArc('M83 45 C93 41, 108 41, 118 46', palette)}
    `,
  },
};
