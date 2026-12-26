import type { HairLayerRenderer } from '@vectorkit/character-kit';
import { highlightArc } from '../../../common/hair/helpers';

export type FlatHairStyleId =
  | 'flatGeoBob'
  | 'flatGeoAfro'
  | 'flatGeoSidePart'
  | 'flatGeoPonytail';

function strokeAttr(palette: Parameters<HairLayerRenderer['renderFront']>[0]): string {
  if (palette.outlineMode === 'none' || palette.strokeWidth <= 0) return '';
  return ` stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"`;
}

/**
 * 扁平插画 · 几何纯色块 D 形波波头、蓬松云朵廓形、包豪斯波浪偏分与雕塑高马尾
 */
export const FLAT_HAIR_RENDERERS: Record<FlatHairStyleId, HairLayerRenderer> = {
  flatGeoBob: {
    renderBack: (palette) => `
      <path d="M56 82 C54 114, 58 134, 70 140 L130 140 C142 134, 146 114, 144 82 C142 48, 124 34, 100 34 C76 34, 58 48, 56 82 Z" fill="${palette.hair}"${strokeAttr(palette)}/>
    `,
    renderFront: (palette) => `
      <path d="M60 85 C60 48, 78 34, 100 34 C122 34, 140 48, 140 85 C132 64, 118 57, 100 57 C82 57, 68 64, 60 85 Z" fill="${palette.hair}"${strokeAttr(palette)}/>
      ${highlightArc('M82 44 C92 40, 108 40, 118 44', palette)}
    `,
  },

  flatGeoAfro: {
    renderBack: (palette) => `
      <circle cx="100" cy="70" r="46" fill="${palette.hair}"${strokeAttr(palette)}/>
      <circle cx="62" cy="84" r="22" fill="${palette.hair}"${strokeAttr(palette)}/>
      <circle cx="138" cy="84" r="22" fill="${palette.hair}"${strokeAttr(palette)}/>
    `,
    renderFront: (palette) => `
      <path d="M63 82 C64 51, 80 39, 100 39 C120 39, 136 51, 137 82 C129 63, 116 54, 100 54 C84 54, 71 63, 63 82 Z" fill="${palette.hair}"${strokeAttr(palette)}/>
      ${highlightArc('M80 42 C92 37, 108 37, 120 42', palette)}
    `,
  },

  flatGeoSidePart: {
    renderFront: (palette) => `
      <path d="M62 88 C58 56, 72 34, 104 33 C128 33, 142 50, 138 88 L134 86 C132 67, 122 57, 104 56 C90 55, 82 65, 67 66 C65 73, 64 80, 62 88 Z" fill="${palette.hair}"${strokeAttr(palette)}/>
      ${highlightArc('M84 42 C96 38, 112 39, 122 45', palette)}
    `,
  },

  flatGeoPonytail: {
    renderBack: (palette) => {
      const tieFill = palette.mode === 'characterColor' ? palette.accessory : palette.clothingSecondary;
      return `
        <path d="M98 33 C118 22, 142 36, 144 68 C145 94, 138 118, 128 130 C123 114, 124 88, 121 68 C118 52, 108 40, 98 33 Z" fill="${palette.hair}"${strokeAttr(palette)}/>
        <circle cx="110" cy="36" r="5.5" fill="${tieFill}"${strokeAttr(palette)}/>
      `;
    },
    renderFront: (palette) => `
      <path d="M63 84 C63 50, 79 35, 100 35 C121 35, 137 50, 137 84 C131 64, 117 55, 100 55 C83 55, 69 64, 63 84 Z" fill="${palette.hair}"${strokeAttr(palette)}/>
      ${highlightArc('M84 44 C93 40, 107 40, 116 44', palette)}
    `,
  },
};
