import type { AccessoryStyleId, CharacterPalette, SimpleSvgPartRenderer } from '@vectorkit/character-kit';

export type HeadwearAndGlassesId = Extract<
  AccessoryStyleId,
  | 'roundWire'
  | 'squareTortoise'
  | 'ovalVintage'
  | 'halfRim'
  | 'browlineGlasses'
  | 'tintedSun'
  | 'beret'
  | 'beanie'
  | 'headphones'
  | 'pearlStuds'
  | 'jadeDrops'
  | 'tasselEarrings'
  | 'antlerFlowerCrown'
  | 'leafWreath'
  | 'sakuraHairpin'
  | 'catHeadphones'
  | 'starHairClips'
  | 'cyberWrapShades'
  | 'boldGeoGlasses'
  | 'rimlessGoldGlasses'
  | 'clawClip'
>;

function accStroke(palette: CharacterPalette, width = palette.strokeWidth): string {
  if (palette.outlineMode === 'none' || width <= 0) return '';
  return `stroke="${palette.ink}" stroke-width="${width.toFixed(2)}" stroke-linejoin="round"`;
}

export const HEADWEAR_AND_GLASSES_RENDERERS: Record<
  HeadwearAndGlassesId,
  SimpleSvgPartRenderer
> = {
  roundWire: (palette) => {
    const frame = palette.glasses;
    return `
      <circle cx="84" cy="87" r="10.5" fill="#ffffff" fill-opacity="0.12" stroke="${frame}" stroke-width="2.4"/>
      <circle cx="116" cy="87" r="10.5" fill="#ffffff" fill-opacity="0.12" stroke="${frame}" stroke-width="2.4"/>
      <path d="M94.5 86 Q100 84 105.5 86" fill="none" stroke="${frame}" stroke-width="2.3"/>
      <line x1="65" y1="86" x2="73.5" y2="86" stroke="${frame}" stroke-width="2.2"/>
      <line x1="126.5" y1="86" x2="135" y2="86" stroke="${frame}" stroke-width="2.2"/>
    `;
  },

  squareTortoise: (palette) => {
    const frame = palette.glasses;
    return `
      <rect x="72" y="79" width="22" height="16" rx="4" fill="#ffffff" fill-opacity="0.14" stroke="${frame}" stroke-width="2.8"/>
      <rect x="106" y="79" width="22" height="16" rx="4" fill="#ffffff" fill-opacity="0.14" stroke="${frame}" stroke-width="2.8"/>
      <line x1="94" y1="86" x2="106" y2="86" stroke="${frame}" stroke-width="2.8"/>
      <line x1="65" y1="86" x2="72" y2="86" stroke="${frame}" stroke-width="2.5"/>
      <line x1="128" y1="86" x2="135" y2="86" stroke="${frame}" stroke-width="2.5"/>
    `;
  },

  ovalVintage: (palette) => {
    const frame = palette.glasses;
    return `
      <ellipse cx="84" cy="87" rx="11" ry="8" fill="#ffffff" fill-opacity="0.14" stroke="${frame}" stroke-width="2.5"/>
      <ellipse cx="116" cy="87" rx="11" ry="8" fill="#ffffff" fill-opacity="0.14" stroke="${frame}" stroke-width="2.5"/>
      <path d="M95 86 Q100 84 105 86" fill="none" stroke="${frame}" stroke-width="2.5"/>
    `;
  },

  halfRim: (palette) => {
    const frame = palette.glasses;
    return `
      <path d="M73 84 L94 84 C94 94, 73 94, 73 84 Z" fill="none" stroke="${frame}" stroke-width="1.5"/>
      <path d="M72 82 L95 82" stroke="${frame}" stroke-width="3" stroke-linecap="round"/>
      <path d="M106 84 L127 84 C127 94, 106 94, 106 84 Z" fill="none" stroke="${frame}" stroke-width="1.5"/>
      <path d="M105 82 L128 82" stroke="${frame}" stroke-width="3" stroke-linecap="round"/>
      <line x1="95" y1="83" x2="105" y2="83" stroke="${frame}" stroke-width="2.5"/>
    `;
  },

  browlineGlasses: (palette) => {
    const frame = palette.glasses;
    return `
      <path d="M72 82.5 Q83 78.5 94 82.5" fill="none" stroke="${frame}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M73 83 C73 93, 93 93, 93 83" fill="#ffffff" fill-opacity="0.12" stroke="${frame}" stroke-width="1.8"/>
      <path d="M106 82.5 Q117 78.5 128 82.5" fill="none" stroke="${frame}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M107 83 C107 93, 127 93, 127 83" fill="#ffffff" fill-opacity="0.12" stroke="${frame}" stroke-width="1.8"/>
      <path d="M94 84 Q100 82 106 84" fill="none" stroke="${frame}" stroke-width="2.4"/>
    `;
  },

  tintedSun: (palette) => {
    const frame = palette.glasses;
    const opacity = palette.mode === 'lineSketch' ? '0.12' : '0.72';
    return `
      <rect x="72" y="79" width="23" height="16" rx="6" fill="${frame}" fill-opacity="${opacity}" stroke="${frame}" stroke-width="2.6"/>
      <rect x="105" y="79" width="23" height="16" rx="6" fill="${frame}" fill-opacity="${opacity}" stroke="${frame}" stroke-width="2.6"/>
      <line x1="95" y1="85" x2="105" y2="85" stroke="${frame}" stroke-width="2.8"/>
    `;
  },

  beret: (palette) => {
    const accFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
    return `
      <path d="M62 56 C56 34, 86 24, 118 29 C139 33, 145 48, 134 57 C118 52, 82 52, 62 56 Z" fill="${accFill}" ${accStroke(palette)}/>
      ${isFlat ? '' : `<line x1="100" y1="22" x2="102" y2="28" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linecap="round"/>`}
    `;
  },

  beanie: (palette) => {
    const accFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    return `
      <path d="M64 60 C65 34, 82 28, 100 28 C118 28, 135 34, 136 60 Z" fill="${accFill}" ${accStroke(palette)}/>
      <rect x="61" y="52" width="78" height="12" rx="6" fill="${accFill}" ${accStroke(palette)}/>
    `;
  },

  headphones: (palette) => {
    const accFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    return `
      <path d="M61 82 C61 42, 139 42, 139 82" fill="none" stroke="${palette.ink}" stroke-width="4.5" stroke-linecap="round"/>
      <rect x="53" y="77" width="11" height="24" rx="5" fill="${accFill}" ${accStroke(palette, palette.strokeWidth * 0.9)}/>
      <rect x="136" y="77" width="11" height="24" rx="5" fill="${accFill}" ${accStroke(palette, palette.strokeWidth * 0.9)}/>
    `;
  },

  pearlStuds: (palette) => {
    const fill = palette.mode === 'clayWhite' ? palette.clothingSecondary : '#ffffff';
    return `
      <circle cx="63" cy="96" r="2.8" fill="${fill}" ${accStroke(palette, 1.8)}/>
      <circle cx="137" cy="96" r="2.8" fill="${fill}" ${accStroke(palette, 1.8)}/>
    `;
  },

  jadeDrops: (palette) => {
    const accFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    return `
      <line x1="63" y1="96" x2="63" y2="102" stroke="${palette.ink}" stroke-width="1.8"/>
      <circle cx="63" cy="104.5" r="3.1" fill="${accFill}" ${accStroke(palette, 1.8)}/>
      <line x1="137" y1="96" x2="137" y2="102" stroke="${palette.ink}" stroke-width="1.8"/>
      <circle cx="137" cy="104.5" r="3.1" fill="${accFill}" ${accStroke(palette, 1.8)}/>
    `;
  },

  tasselEarrings: (palette) => {
    const accFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    const tasselColor = palette.mode === 'lineSketch' ? palette.ink : palette.accessory;
    const bead = palette.mode === 'clayWhite' ? palette.clothingSecondary : '#ffffff';
    return `
      <line x1="63" y1="96" x2="63" y2="101" stroke="${palette.ink}" stroke-width="1.7"/>
      <circle cx="63" cy="103" r="2.3" fill="${bead}" ${accStroke(palette, 1.6)}/>
      <circle cx="63" cy="107.5" r="2.6" fill="${accFill}" ${accStroke(palette, 1.6)}/>
      <path d="M62 110 L61.2 118 M64 110 L64.8 118" stroke="${tasselColor}" stroke-width="1.7" stroke-linecap="round"/>

      <line x1="137" y1="96" x2="137" y2="101" stroke="${palette.ink}" stroke-width="1.7"/>
      <circle cx="137" cy="103" r="2.3" fill="${bead}" ${accStroke(palette, 1.6)}/>
      <circle cx="137" cy="107.5" r="2.6" fill="${accFill}" ${accStroke(palette, 1.6)}/>
      <path d="M136 110 L135.2 118 M138 110 L138.8 118" stroke="${tasselColor}" stroke-width="1.7" stroke-linecap="round"/>
    `;
  },

  // 森系自然：小鹿枝桠与森林野花冠
  antlerFlowerCrown: (palette) => {
    const isSketch = palette.mode === 'lineSketch';
    const antlerFill = isSketch ? '#ffffff' : palette.mode === 'clayWhite' ? palette.accessory : '#8c6239';
    const leafFill = isSketch ? '#ffffff' : palette.accessory;
    const blossomFill = isSketch ? '#ffffff' : palette.clothingSecondary;
    return `
      <g>
        <path d="M74 44 C66 34, 63 24, 68 15 M67 28 L59 23 M67 21 L72 17" fill="none" stroke="${antlerFill}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M126 44 C134 34, 137 24, 132 15 M133 28 L141 23 M133 21 L128 17" fill="none" stroke="${antlerFill}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M68 46 Q100 35 132 46" fill="none" stroke="${palette.ink}" stroke-width="2.0" stroke-linecap="round"/>
        <ellipse cx="81" cy="41" rx="4.2" ry="2.2" transform="rotate(-20 81 41)" fill="${leafFill}" ${accStroke(palette, 1.4)}/>
        <ellipse cx="119" cy="41" rx="4.2" ry="2.2" transform="rotate(20 119 41)" fill="${leafFill}" ${accStroke(palette, 1.4)}/>
        <circle cx="92" cy="38.5" r="3.2" fill="${blossomFill}" ${accStroke(palette, 1.4)}/>
        <circle cx="100" cy="37.5" r="3.8" fill="${leafFill}" ${accStroke(palette, 1.4)}/>
        <circle cx="108" cy="38.5" r="3.2" fill="${blossomFill}" ${accStroke(palette, 1.4)}/>
      </g>
    `;
  },

  // 森系自然：藤蔓绿叶发环
  leafWreath: (palette) => {
    const isSketch = palette.mode === 'lineSketch';
    const leafFill = isSketch ? '#ffffff' : palette.accessory;
    return `
      <g>
        <path d="M66 51 Q100 36 134 51" fill="none" stroke="${palette.ink}" stroke-width="1.8" stroke-linecap="round"/>
        <ellipse cx="75" cy="46" rx="4.8" ry="2.3" transform="rotate(-28 75 46)" fill="${leafFill}" ${accStroke(palette, 1.3)}/>
        <ellipse cx="88" cy="41" rx="5.0" ry="2.3" transform="rotate(-14 88 41)" fill="${leafFill}" ${accStroke(palette, 1.3)}/>
        <ellipse cx="100" cy="39.5" rx="4.8" ry="2.3" fill="${leafFill}" ${accStroke(palette, 1.3)}/>
        <ellipse cx="112" cy="41" rx="5.0" ry="2.3" transform="rotate(14 112 41)" fill="${leafFill}" ${accStroke(palette, 1.3)}/>
        <ellipse cx="125" cy="46" rx="4.8" ry="2.3" transform="rotate(28 125 46)" fill="${leafFill}" ${accStroke(palette, 1.3)}/>
      </g>
    `;
  },

  // 日系清新：樱花一字发夹
  sakuraHairpin: (palette) => {
    const isSketch = palette.mode === 'lineSketch';
    const petalFill = isSketch ? '#ffffff' : palette.accessory;
    return `
      <g transform="translate(126, 56) rotate(16)">
        <rect x="-8" y="-1" width="16" height="2.4" rx="1.2" fill="${palette.ink}"/>
        <circle cx="-2.8" cy="-1.2" r="2.6" fill="${petalFill}" ${accStroke(palette, 1.2)}/>
        <circle cx="2.8" cy="-1.2" r="2.6" fill="${petalFill}" ${accStroke(palette, 1.2)}/>
        <circle cx="0" cy="-3.6" r="2.6" fill="${petalFill}" ${accStroke(palette, 1.2)}/>
        <circle cx="0" cy="1.2" r="2.6" fill="${petalFill}" ${accStroke(palette, 1.2)}/>
      </g>
    `;
  },

  // 二次元：猫耳偶像耳麦
  catHeadphones: (palette) => {
    const isSketch = palette.mode === 'lineSketch';
    const shell = isSketch ? '#ffffff' : palette.accessory;
    const earInner = isSketch ? '#ffffff' : palette.clothingSecondary;
    return `
      <g>
        <path d="M61 82 C61 42, 139 42, 139 82" fill="none" stroke="${palette.ink}" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M72 48 L67 28 L86 41 Z" fill="${shell}" ${accStroke(palette, 2.0)}/>
        <path d="M74 44 L71 33 L82 40 Z" fill="${earInner}"/>
        <path d="M128 48 L133 28 L114 41 Z" fill="${shell}" ${accStroke(palette, 2.0)}/>
        <path d="M126 44 L129 33 L118 40 Z" fill="${earInner}"/>
        <rect x="53" y="76" width="11" height="24" rx="5.2" fill="${shell}" ${accStroke(palette, 2.0)}/>
        <rect x="136" y="76" width="11" height="24" rx="5.2" fill="${shell}" ${accStroke(palette, 2.0)}/>
      </g>
    `;
  },

  // 二次元：星形双色发夹
  starHairClips: (palette) => {
    const isSketch = palette.mode === 'lineSketch';
    const fill = isSketch ? '#ffffff' : palette.accessory;
    const star = 'M0 -5 L1.5 -1.6 L5 -1.4 L2.2 0.8 L3.2 4.4 L0 2.4 L-3.2 4.4 L-2.2 0.8 L-5 -1.4 L-1.5 -1.6 Z';
    return `
      <g transform="translate(72, 60) rotate(-14)">
        <path d="${star}" fill="${fill}" ${accStroke(palette, 1.5)}/>
      </g>
      <g transform="translate(128, 59) rotate(16)">
        <path d="${star}" fill="${fill}" ${accStroke(palette, 1.5)}/>
      </g>
    `;
  },

  // Y2K 千禧风：未来复古包裹式彩色护目风镜
  cyberWrapShades: (palette) => {
    const frame = palette.glasses;
    const lensOpacity = palette.mode === 'lineSketch' ? '0.16' : '0.84';
    return `
      <g>
        <path d="M68 82 C72 76, 94 76, 99 82 L101 82 C106 76, 128 76, 132 82 L130 92 C125 96, 108 95, 103 88 L97 88 C92 95, 75 96, 70 92 Z" fill="${palette.accessory}" fill-opacity="${lensOpacity}" stroke="${frame}" stroke-width="2.4" stroke-linejoin="round"/>
        ${
          palette.mode === 'characterColor'
            ? `<path d="M74 82 L82 90 M112 81 L120 89" stroke="#ffffff" stroke-opacity="0.55" stroke-width="2.2" stroke-linecap="round"/>`
            : ''
        }
      </g>
    `;
  },

  // 扁平插画：几何粗框造型眼镜（适配无外描边纯色块视觉）
  boldGeoGlasses: (palette) => {
    const frame = palette.glasses;
    return `
      <circle cx="84" cy="87" r="10.2" fill="none" stroke="${frame}" stroke-width="3.6"/>
      <circle cx="116" cy="87" r="10.2" fill="none" stroke="${frame}" stroke-width="3.6"/>
      <line x1="94" y1="86" x2="106" y2="86" stroke="${frame}" stroke-width="3.4"/>
    `;
  },

  // 韩系时尚：极细金色无框眼镜
  rimlessGoldGlasses: (palette) => {
    const metal = palette.mode === 'characterColor' ? palette.glasses : palette.ink;
    return `
      <polygon points="73,83 94,82.5 93,93 74,92.5" fill="#ffffff" fill-opacity="0.16" stroke="${metal}" stroke-width="1.35" stroke-linejoin="round"/>
      <polygon points="106,82.5 127,83 126,92.5 107,93" fill="#ffffff" fill-opacity="0.16" stroke="${metal}" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M94 84 Q100 82 106 84" fill="none" stroke="${metal}" stroke-width="1.8"/>
    `;
  },

  // 韩系时尚：法式琥珀发抓鲨鱼夹
  clawClip: (palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    return `
      <g transform="translate(122, 46) rotate(24)">
        <rect x="-7" y="-4.5" width="14" height="9" rx="3.2" fill="${fill}" ${accStroke(palette, 1.6)}/>
        <line x1="-3.5" y1="-4.5" x2="-3.5" y2="4.5" stroke="${palette.ink}" stroke-width="1.2"/>
        <line x1="0" y1="-4.5" x2="0" y2="4.5" stroke="${palette.ink}" stroke-width="1.2"/>
        <line x1="3.5" y1="-4.5" x2="3.5" y2="4.5" stroke="${palette.ink}" stroke-width="1.2"/>
      </g>
    `;
  },
};

