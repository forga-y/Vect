import type {
  CharacterPalette,
  CheekStyleId,
  EarStyleId,
  FaceShapeId,
  MouthStyleId,
  NoseStyleId,
  Point2D,
  SimpleSvgPartRenderer,
} from '@vectorkit/character-kit';

export function renderNeckBase(
  palette: CharacterPalette,
  neckTop: Point2D = { x: 100, y: 120 },
  neckBase: Point2D = { x: 100, y: 140 },
  neckScale = 1
): string {
  const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
  const sw = palette.strokeWidth;
  const isSketch = palette.mode === 'lineSketch';
  const tl = (neckTop.x - 10.2 * neckScale).toFixed(1);
  const tr = (neckTop.x + 10.2 * neckScale).toFixed(1);
  const bl = (neckBase.x - 11.4 * neckScale).toFixed(1);
  const br = (neckBase.x + 11.4 * neckScale).toFixed(1);
  const ty = neckTop.y.toFixed(1);
  const by = (neckBase.y + 10).toFixed(1);
  const shY = (neckTop.y + 4).toFixed(1);

  return `
    <path d="M${tl} ${ty} L${bl} ${by} L${br} ${by} L${tr} ${ty} Z" fill="${palette.skin}"/>
    ${
      isFlat
        ? `<path d="M${tl} ${ty} L${tr} ${ty} L${(neckTop.x + 10.6 * neckScale).toFixed(1)} ${(neckTop.y + 11).toFixed(1)} Q${neckTop.x.toFixed(1)} ${(neckTop.y + 14).toFixed(1)} ${(neckTop.x - 10.6 * neckScale).toFixed(1)} ${(neckTop.y + 11).toFixed(1)} Z" fill="${palette.skinShadow}" fill-opacity="0.16"/>`
        : `<line x1="${tl}" y1="${ty}" x2="${bl}" y2="${by}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linecap="round"/>
           <line x1="${tr}" y1="${ty}" x2="${br}" y2="${by}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linecap="round"/>`
    }
    ${
      !isFlat && !isSketch
        ? `<path d="M${tl} ${shY} C${(neckTop.x - 4 * neckScale).toFixed(1)} ${(neckTop.y + 9).toFixed(1)}, ${(neckTop.x + 4 * neckScale).toFixed(1)} ${(neckTop.y + 9).toFixed(1)}, ${tr} ${shY}" fill="none" stroke="${palette.skinShadow}" stroke-opacity="0.22" stroke-width="${(sw * 0.9).toFixed(2)}"/>`
        : ''
    }
  `;
}

/** 耳部渲染器：正交支持常规人耳与森系/二次元精灵尖耳 */
export function renderEars(
  palette: CharacterPalette,
  earStyle: EarStyleId = 'human'
): string {
  const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const strokeAttr = isFlat
    ? ''
    : `stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"`;

  if (earStyle === 'elf') {
    return `
      <path d="M67 83 C58 80, 48 74, 44 72 C48 81, 53 93, 62 97 C64.5 98, 66.8 97.5, 68 95" fill="${palette.skin}" ${strokeAttr}/>
      <path d="M133 83 C142 80, 152 74, 156 72 C152 81, 147 93, 138 97 C135.5 98, 133.2 97.5, 132 95" fill="${palette.skin}" ${strokeAttr}/>
      ${
        isFlat
          ? ''
          : `<path d="M63.5 87 C57.5 84, 52.5 80.5, 49.5 78.5" fill="none" stroke="${palette.ink}" stroke-opacity="0.38" stroke-width="${(dw * 0.7).toFixed(2)}" stroke-linecap="round"/>
             <path d="M136.5 87 C142.5 84, 147.5 80.5, 150.5 78.5" fill="none" stroke="${palette.ink}" stroke-opacity="0.38" stroke-width="${(dw * 0.7).toFixed(2)}" stroke-linecap="round"/>`
      }
    `;
  }

  return `
    <path d="M67 84 C60.5 83, 58.5 91.5, 61.5 97.5 C63.5 101, 66.5 100.5, 68 97" fill="${palette.skin}" ${strokeAttr}/>
    <path d="M133 84 C139.5 83, 141.5 91.5, 138.5 97.5 C136.5 101, 133.5 100.5, 132 97" fill="${palette.skin}" ${strokeAttr}/>
    ${
      isFlat
        ? ''
        : `<path d="M64.5 88.5 C62.5 90, 62.5 94, 65 95.5" fill="none" stroke="${palette.ink}" stroke-opacity="0.42" stroke-width="${(dw * 0.72).toFixed(2)}" stroke-linecap="round"/>
           <path d="M135.5 88.5 C137.5 90, 137.5 94, 135 95.5" fill="none" stroke="${palette.ink}" stroke-opacity="0.42" stroke-width="${(dw * 0.72).toFixed(2)}" stroke-linecap="round"/>`
    }
  `;
}

function facePath(d: string, palette: CharacterPalette): string {
  const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
  return isFlat
    ? `<path d="${d}" fill="${palette.skin}"/>`
    : `<path d="${d}" fill="${palette.skin}" stroke="${palette.ink}" stroke-width="${(palette.strokeWidth * 1.03).toFixed(2)}" stroke-linejoin="round"/>`;
}

export const FACE_SHAPE_RENDERERS: Record<FaceShapeId, SimpleSvgPartRenderer> = {
  classicOval: (palette) =>
    facePath('M66 78 C66 47, 134 47, 134 78 C134 114, 119 129, 100 129 C81 129, 66 114, 66 78 Z', palette),
  softSquare: (palette) =>
    facePath('M66 78 C66 47, 134 47, 134 78 C134 106, 126 125, 108 128 L92 128 C74 125, 66 106, 66 78 Z', palette),
  friendlyRound: (palette) =>
    facePath('M65.5 79 C65.5 47, 134.5 47, 134.5 79 C134.5 117, 118 128, 100 128 C82 128, 65.5 117, 65.5 79 Z', palette),
  melonOval: (palette) =>
    facePath('M66.5 77 C66.5 47, 133.5 47, 133.5 77 C133.5 110, 116 128, 100 129 C84 128, 66.5 110, 66.5 77 Z', palette),
  jadeOval: (palette) =>
    facePath('M66.5 78 C66.5 47, 133.5 47, 133.5 78 C133.5 108, 121 124, 106 128.5 C102 129.5, 98 129.5, 94 128.5 C79 124, 66.5 108, 66.5 78 Z', palette),
  sculptedJaw: (palette) =>
    facePath('M66.5 77 C66.5 47, 133.5 47, 133.5 77 C133.5 103, 127 120, 111 127 C104 129.5, 96 129.5, 89 127 C73 120, 66.5 103, 66.5 77 Z', palette),
  animeVChin: (palette) =>
    facePath('M66 76 C66 47, 134 47, 134 76 C134 103, 121 120, 104.5 129 C101.5 130.5, 98.5 130.5, 95.5 129 C79 120, 66 103, 66 76 Z', palette),
  koreanSoftOval: (palette) =>
    facePath('M67 77 C67 48, 133 48, 133 77 C133 108, 118 126.5, 103 129 C101 129.4, 99 129.4, 97 129 C82 126.5, 67 108, 67 77 Z', palette),
  flatGeometric: (palette) =>
    facePath('M67 76 C67 48, 133 48, 133 76 L132 95 C130 116, 116 128, 100 128 C84 128, 70 116, 68 95 Z', palette),
  elfSlender: (palette) =>
    facePath('M67.5 76 C67.5 47, 132.5 47, 132.5 76 C132 104, 118 123, 103 129.5 C101 130.2, 99 130.2, 97 129.5 C82 123, 68 104, 67.5 76 Z', palette),
};

export const CHEEK_RENDERERS: Record<CheekStyleId, SimpleSvgPartRenderer> = {
  none: () => '',
  rosy: (palette) =>
    palette.mode === 'characterColor'
      ? `<ellipse cx="77" cy="99" rx="5.5" ry="3.1" fill="#fb7185" fill-opacity="0.42"/><ellipse cx="123" cy="99" rx="5.5" ry="3.1" fill="#fb7185" fill-opacity="0.42"/>`
      : '',
  peachGlow: (palette) =>
    palette.mode === 'characterColor'
      ? `<ellipse cx="77" cy="98" rx="5.5" ry="2.8" fill="#fda4af" fill-opacity="0.42"/><ellipse cx="123" cy="98" rx="5.5" ry="2.8" fill="#fda4af" fill-opacity="0.42"/>`
      : '',
  warmGlow: (palette) =>
    palette.mode === 'characterColor'
      ? `<ellipse cx="77" cy="99" rx="6" ry="3.3" fill="#f97316" fill-opacity="0.26"/><ellipse cx="123" cy="99" rx="6" ry="3.3" fill="#f97316" fill-opacity="0.26"/>`
      : '',
  freckles: (palette) =>
    palette.mode === 'clayWhite'
      ? ''
      : `<g fill="${palette.ink}" fill-opacity="0.45"><circle cx="76" cy="98" r="1.1"/><circle cx="80" cy="100" r="1.1"/><circle cx="74" cy="101" r="1.1"/><circle cx="124" cy="98" r="1.1"/><circle cx="120" cy="100" r="1.1"/><circle cx="126" cy="101" r="1.1"/></g>`,
  animeSlashBlush: (palette) =>
    palette.mode !== 'characterColor'
      ? ''
      : `<g>
          <ellipse cx="77" cy="98" rx="6.2" ry="3.2" fill="#fb7185" fill-opacity="0.32"/>
          <ellipse cx="123" cy="98" rx="6.2" ry="3.2" fill="#fb7185" fill-opacity="0.32"/>
          <path d="M74.5 99.5 L76.2 96.2 M77.5 99.5 L79.2 96.2 M120.8 99.5 L122.5 96.2 M123.8 99.5 L125.5 96.2" stroke="#f43f5e" stroke-opacity="0.58" stroke-width="1.15" stroke-linecap="round"/>
        </g>`,
  koreanWaterBlush: (palette) =>
    palette.mode !== 'characterColor'
      ? ''
      : `<ellipse cx="77.5" cy="96.5" rx="6.8" ry="3.8" fill="#fda4af" fill-opacity="0.46"/>
         <ellipse cx="122.5" cy="96.5" rx="6.8" ry="3.8" fill="#fda4af" fill-opacity="0.46"/>
         <circle cx="99.8" cy="97.5" r="2.2" fill="#fda4af" fill-opacity="0.25"/>`,
  moriFreckleWarm: (palette) =>
    palette.mode === 'clayWhite'
      ? ''
      : `<g>
          ${
            palette.mode === 'characterColor'
              ? `<ellipse cx="77" cy="98.5" rx="6.5" ry="3.4" fill="#fb923c" fill-opacity="0.26"/>
                 <ellipse cx="123" cy="98.5" rx="6.5" ry="3.4" fill="#fb923c" fill-opacity="0.26"/>`
              : ''
          }
          <g fill="${palette.ink}" fill-opacity="0.42">
            <circle cx="75.5" cy="97.5" r="0.95"/><circle cx="79.5" cy="99.2" r="1.05"/><circle cx="74.2" cy="100.4" r="0.9"/>
            <circle cx="124.5" cy="97.5" r="0.95"/><circle cx="120.5" cy="99.2" r="1.05"/><circle cx="125.8" cy="100.4" r="0.9"/>
          </g>
        </g>`,
};

export const NOSE_RENDERERS: Record<NoseStyleId, SimpleSvgPartRenderer> = {
  minimalCurve: (palette) =>
    `<path d="M100 88 C102 93, 102 97, 98 99" fill="none" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linecap="round"/>`,
  buttonDot: (palette) =>
    `<path d="M97.5 97 C99.2 98.8, 101.8 98.8, 103.5 97" fill="none" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linecap="round"/>`,
  straightLine: (palette) =>
    `<path d="M100 86 Q100 94 99 97 Q97.5 99 96 98.5" fill="none" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>`,
  delicateTip: (palette) =>
    `<path d="M99.5 89 C101 93, 101.5 96.5, 98.5 98" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 0.88).toFixed(2)}" stroke-linecap="round"/>`,
  softBridge: (palette) =>
    `<path d="M99.6 87.5 C100.4 92, 100.5 95.5, 99.6 97.6" fill="none" stroke="${palette.ink}" stroke-opacity="0.72" stroke-width="${(palette.detailStrokeWidth * 0.84).toFixed(2)}" stroke-linecap="round"/>
    <path d="M98.2 98.4 Q100 99.6 101.8 98.4" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 0.85).toFixed(2)}" stroke-linecap="round"/>`,
  notionHook: (palette) =>
    `<path d="M99 86 C101 92, 104 96, 103 98 C102 100, 98 100, 96 99" fill="none" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linecap="round"/>`,
  animePoint: (palette) => `
    <path d="M100.4 93.5 L99.0 97.6" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 0.84).toFixed(2)}" stroke-linecap="round"/>
    ${
      palette.mode === 'characterColor'
        ? `<path d="M99.2 97.6 L101.8 96.4 L100.4 93.8 Z" fill="${palette.skinShadow}" fill-opacity="0.16"/>`
        : ''
    }
  `,
  flatDot: (palette) =>
    palette.outlineMode === 'none'
      ? `<path d="M99.6 88 L102.2 97.2 L97.8 97.2 Z" fill="${palette.skinShadow}" fill-opacity="0.22"/>`
      : `<circle cx="100" cy="96.8" r="1.35" fill="${palette.ink}"/>`,
  koreanSoftLine: (palette) => `
    <path d="M99.8 89 C100.2 93.5, 100.2 96, 99.2 98" fill="none" stroke="${palette.ink}" stroke-opacity="0.55" stroke-width="${(palette.detailStrokeWidth * 0.78).toFixed(2)}" stroke-linecap="round"/>
    ${
      palette.mode === 'characterColor'
        ? `<circle cx="100" cy="97.2" r="1.15" fill="#ffffff" fill-opacity="0.45"/>`
        : ''
    }
  `,
};

export const MOUTH_RENDERERS: Record<MouthStyleId, SimpleSvgPartRenderer> = {
  openLaugh: (palette) => {
    const teethFill = palette.mode === 'clayWhite' ? '#f8f7f4' : '#ffffff';
    return `<path d="M91 108 Q100 120 109 108 Z" fill="${teethFill}" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linejoin="round"/>`;
  },
  smirk: (palette) =>
    `<path d="M93 111 C99 112, 105 110, 109 107" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 1.04).toFixed(2)}" stroke-linecap="round"/>`,
  calmLine: (palette) =>
    `<line x1="94" y1="111" x2="106" y2="111" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 1.04).toFixed(2)}" stroke-linecap="round"/>`,
  catSmile: (palette) =>
    `<path d="M92 110 C95 113, 98 113, 100 109 C102 113, 105 113, 108 110" fill="none" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linecap="round"/>`,
  wideGrin: (palette) =>
    `<path d="M90 108 Q100 118 110 108" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 1.08).toFixed(2)}" stroke-linecap="round"/>`,
  cherrySmile: (palette) => `
    ${
      palette.mode === 'characterColor'
        ? `<path d="M95.5 109.6 Q98 108 100 109.2 Q102 108 104.5 109.6 Q100 113.8 95.5 109.6 Z" fill="#e11d48" fill-opacity="0.34"/>`
        : ''
    }
    <path d="M94.5 109.5 Q100 113.5 105.5 109.5" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 0.96).toFixed(2)}" stroke-linecap="round"/>
  `,
  warmBean: (palette) => `
    <path d="M93 109.2 C96.5 112.8, 103.5 112.8, 107 109.2" fill="none" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth.toFixed(2)}" stroke-linecap="round"/>
    <path d="M97.5 113.6 Q100 114.6 102.5 113.6" fill="none" stroke="${palette.ink}" stroke-opacity="0.32" stroke-width="${(palette.detailStrokeWidth * 0.72).toFixed(2)}" stroke-linecap="round"/>
  `,
  gentleSmile: (palette) =>
    `<path d="M92 109 C96 114, 104 114, 108 109" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 1.04).toFixed(2)}" stroke-linecap="round"/>`,
  animeCatGrin: (palette) => `
    <path d="M93.5 109.5 C95.8 112.2, 98.2 111.8, 100 108.8 C101.8 111.8, 104.2 112.2, 106.5 109.5" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 0.92).toFixed(2)}" stroke-linecap="round"/>
  `,
  animeSparkleOpen: (palette) => {
    const inner = palette.mode === 'characterColor' ? '#e11d48' : palette.mode === 'clayWhite' ? '#d4d4d8' : '#ffffff';
    const tongue = palette.mode === 'characterColor' ? '#fda4af' : palette.skinShadow;
    return `
      <path d="M93.5 108.2 Q100 107.2 106.5 108.2 C106.2 115.2, 103.5 117.5, 100 117.5 C96.5 117.5, 93.8 115.2, 93.5 108.2 Z" fill="${inner}" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 0.85).toFixed(2)}" stroke-linejoin="round"/>
      ${
        palette.mode === 'characterColor'
          ? `<path d="M96.2 115.0 Q100 112.2 103.8 115.0 Q100 117.2 96.2 115.0 Z" fill="${tongue}"/>`
          : ''
      }
    `;
  },
  koreanDewyTint: (palette) => `
    ${
      palette.mode === 'characterColor'
        ? `<path d="M94.2 110.2 Q97.5 108.4 100 109.6 Q102.5 108.4 105.8 110.2 Q100 115.2 94.2 110.2 Z" fill="#f43f5e" fill-opacity="0.46"/>
           <line x1="98.2" y1="112.2" x2="101.8" y2="112.2" stroke="#ffffff" stroke-opacity="0.55" stroke-width="1.2" stroke-linecap="round"/>`
        : ''
    }
    <path d="M94.5 110.2 Q100 112.6 105.5 110.2" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 0.86).toFixed(2)}" stroke-linecap="round"/>
  `,
  flatSimpleArc: (palette) =>
    `<path d="M93.5 110 Q100 114.2 106.5 110" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 1.15).toFixed(2)}" stroke-linecap="round"/>`,
  flatGeometricSmile: (palette) =>
    palette.mode === 'characterColor'
      ? `<path d="M92.5 109 L107.5 109 C107.5 115.5, 92.5 115.5, 92.5 109 Z" fill="${palette.accessory}"/>`
      : `<path d="M92.5 109 L107.5 109 C107.5 115.5, 92.5 115.5, 92.5 109 Z" fill="${palette.clothingSecondary}" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linejoin="round"/>`,
  moriSoftSmile: (palette) => `
    <path d="M94.5 109.6 C97.2 112.2, 102.8 112.2, 105.5 109.6" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 0.92).toFixed(2)}" stroke-linecap="round"/>
  `,
  y2kGlossPout: (palette) => `
    ${
      palette.mode === 'characterColor'
        ? `<ellipse cx="100" cy="110.8" rx="6.2" ry="3.2" fill="#ec4899" fill-opacity="0.52"/>
           <ellipse cx="99.2" cy="111.6" rx="2.4" ry="0.9" fill="#ffffff" fill-opacity="0.72"/>`
        : ''
    }
    <path d="M94.2 110.4 Q100 112.2 105.8 110.4" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 0.94).toFixed(2)}" stroke-linecap="round"/>
  `,
};

