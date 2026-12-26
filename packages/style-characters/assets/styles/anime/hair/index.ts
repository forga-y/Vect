import type { HairLayerRenderer } from '@vectorkit/character-kit';
import {
  cheekWisps,
  hairTie,
  highlightArc,
  strandLine,
} from '../../../common/hair/helpers';

export type AnimeHairStyleId =
  | 'animeTwinTails'
  | 'animeAhogeShort'
  | 'animeIdolWaves'
  | 'animeSpikyShonen'
  | 'animeHimeRolls';

/**
 * 二次元 Anime · 夸张轮廓双马尾、呆毛少年短发、偶像大波浪、热血刺猬头与大小姐螺旋卷
 */
export const ANIME_HAIR_RENDERERS: Record<AnimeHairStyleId, HairLayerRenderer> = {
  animeTwinTails: {
    renderBack: (palette) => {
      const sw = palette.strokeWidth;
      const fill = palette.hair;
      const ink = palette.ink;
      const ribbonFill = palette.mode === 'characterColor' ? palette.accessory : palette.clothingSecondary;
      return `
        <!-- 左侧蓬松高双马尾 -->
        <path d="M64 46 C40 42, 26 76, 31 124 C34 150, 44 176, 56 186 C54 162, 54 134, 60 106 C64 84, 67 64, 67 52 Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- 右侧蓬松高双马尾 -->
        <path d="M136 46 C160 42, 174 76, 169 124 C166 150, 156 176, 144 186 C146 162, 146 134, 140 106 C136 84, 133 64, 133 52 Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${strandLine('M45 72 C38 106, 41 142, 49 172', palette, 0.34)}
        ${strandLine('M155 72 C162 106, 159 142, 151 172', palette, 0.34)}
        <!-- 双马尾蝴蝶结发饰 -->
        <path d="M60 48 L51 42 L53 53 Z M60 48 L67 41 L68 51 Z" fill="${ribbonFill}" stroke="${ink}" stroke-width="${(palette.detailStrokeWidth * 0.78).toFixed(2)}" stroke-linejoin="round"/>
        <path d="M140 48 L149 42 L147 53 Z M140 48 L133 41 L132 51 Z" fill="${ribbonFill}" stroke="${ink}" stroke-width="${(palette.detailStrokeWidth * 0.78).toFixed(2)}" stroke-linejoin="round"/>
        ${hairTie(62, 49, 7, 11, -30, palette)}
        ${hairTie(138, 49, 7, 11, 30, palette)}
      `;
    },
    renderFront: (palette) => {
      const sw = palette.strokeWidth;
      return `
        <!-- 日系 M 字刘海与修容侧发 -->
        <path d="M61 88 C60 50, 78 35, 100 35 C122 35, 140 50, 139 88 L134 106 C131 92, 130 74, 125 63 C121 71, 116 74, 111 65 C106 72, 102 74, 100 62 C98 74, 94 72, 89 65 C84 74, 79 71, 75 63 C70 74, 69 92, 66 106 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${highlightArc('M77 49 C88 43, 112 43, 123 49', palette)}
      `;
    },
  },

  animeAhogeShort: {
    renderFront: (palette) => {
      const sw = palette.strokeWidth;
      return `
        <!-- 标志性呆毛(Ahoge) -->
        <path d="M98 36 C95 21, 108 14, 116 21 C109 22, 104 28, 104 37 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${(sw * 0.9).toFixed(2)}" stroke-linejoin="round"/>
        <path d="M60 88 C58 53, 75 35, 100 35 C125 35, 142 53, 140 88 L135 90 C133 74, 128 65, 121 62 C117 72, 110 73, 105 63 C101 73, 95 73, 90 63 C84 72, 78 70, 75 62 C70 70, 67 79, 65 90 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${highlightArc('M79 48 C90 43, 110 43, 121 48', palette)}
      `;
    },
  },

  animeIdolWaves: {
    renderBack: (palette) => `
      <path d="M51 82 C42 106, 48 130, 41 154 C36 174, 46 191, 61 195 L139 195 C154 191, 164 174, 159 154 C152 130, 158 106, 149 82 C144 46, 125 34, 100 34 C75 34, 56 46, 51 82 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M54 114 C48 138, 52 164, 59 186', palette, 0.34)}
      ${strandLine('M146 114 C152 138, 148 164, 141 186', palette, 0.34)}
    `,
    renderFront: (palette) => {
      const sw = palette.strokeWidth;
      const fill = palette.hair;
      const ink = palette.ink;
      return `
        <path d="M60 88 C60 49, 78 34, 100 34 C122 34, 140 49, 140 88 L135 112 C131 94, 130 74, 124 62 C119 70, 112 72, 107 62 C102 68, 98 68, 93 62 C88 72, 81 70, 76 62 C70 74, 69 94, 65 112 Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- 动漫感双段光环高光 -->
        ${highlightArc('M75 50 C85 45, 95 45, 101 48', palette)}
        ${highlightArc('M108 48 C114 45, 122 46, 127 51', palette)}
      `;
    },
  },

  animeSpikyShonen: {
    renderFront: (palette) => {
      const sw = palette.strokeWidth;
      return `
        <!-- 热血少年动态刺猬廓形 -->
        <path d="M61 88 L53 72 L61 65 L57 46 L73 46 L81 26 L98 35 L112 24 L120 39 L139 39 L136 56 L147 68 L139 88 L134 86 C132 72, 127 64, 121 62 L114 75 L105 63 L98 76 L90 62 L81 74 L75 62 C70 69, 67 78, 65 86 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${highlightArc('M82 47 C94 42, 110 43, 120 49', palette)}
      `;
    },
  },

  animeHimeRolls: {
    renderBack: (palette) => `
      <path d="M55 84 C47 104, 52 126, 46 146 C42 164, 51 182, 63 188 L137 188 C149 182, 158 164, 154 146 C148 126, 153 104, 145 84 C141 47, 123 35, 100 35 C77 35, 59 47, 55 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
    `,
    renderFront: (palette) => {
      const sw = palette.strokeWidth;
      const fill = palette.hair;
      const ink = palette.ink;
      return `
        <!-- 姬发齐刘海 + 螺旋纵卷双鬓 -->
        <path d="M61 88 C61 50, 79 35, 100 35 C121 35, 139 50, 139 88 L132 82 C131 69, 128 63, 124 62 L117 65 L105 65 Q101 65 100 60 Q99 65 95 65 L83 65 L76 62 C72 63, 69 69, 68 82 Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- 左大小姐纵卷 -->
        <path d="M61 85 C54 96, 56 112, 63 118 C57 128, 59 144, 67 151 C63 160, 67 170, 72 173 C75 164, 75 148, 72 132 C74 114, 72 97, 67 84 Z" fill="${fill}" stroke="${ink}" stroke-width="${(sw * 0.92).toFixed(2)}" stroke-linejoin="round"/>
        <!-- 右大小姐纵卷 -->
        <path d="M139 85 C146 96, 144 112, 137 118 C143 128, 141 144, 133 151 C137 160, 133 170, 128 173 C125 164, 125 148, 128 132 C126 114, 128 97, 133 84 Z" fill="${fill}" stroke="${ink}" stroke-width="${(sw * 0.92).toFixed(2)}" stroke-linejoin="round"/>
        ${highlightArc('M81 46 C92 42, 108 42, 119 46', palette)}
      `;
    },
  },
};
