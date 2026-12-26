import {
  fmt,
  type AccessoryStyleId,
  type BodyAccessoryRenderer,
  type CharacterPalette,
} from '@vectorkit/character-kit';

export type BodyPropId = Extract<
  AccessoryStyleId,
  | 'leatherTote'
  | 'bambooTote'
  | 'coffeeCup'
  | 'teaCup'
  | 'camera'
  | 'jadePendant'
  | 'foldingFan'
  | 'scrollProp'
  | 'herbBasket'
  | 'canvasSchoolBag'
  | 'idolMic'
  | 'starChoker'
  | 'flipPhone'
  | 'metallicMiniBag'
  | 'flatGeoTote'
  | 'quiltedMiniBag'
  | 'icedAmericano'
>;

function propStroke(palette: CharacterPalette, width = palette.strokeWidth): string {
  if (palette.outlineMode === 'none' || width <= 0) return '';
  return `stroke="${palette.ink}" stroke-width="${width.toFixed(2)}" stroke-linejoin="round"`;
}

export const BODY_ACCESSORY_RENDERERS: Record<BodyPropId, BodyAccessoryRenderer> = {
  leatherTote: (rig, palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)})">
        <path d="M-5.5 10 C-5.5 -2.5, 6.5 -2.5, 6.5 10" fill="none" stroke="${palette.ink}" stroke-width="${Math.max(2, palette.strokeWidth)}" stroke-linecap="round"/>
        <rect x="-12" y="10" width="25" height="29" rx="4" fill="${fill}" ${propStroke(palette)}/>
        ${isFlat ? '' : `<line x1="-11" y1="17" x2="12" y2="17" stroke="${palette.ink}" stroke-opacity="0.35" stroke-width="${(palette.detailStrokeWidth * 0.8).toFixed(2)}"/>`}
      </g>
    `;
  },

  bambooTote: (rig, palette) => {
    const fill =
      palette.mode === 'characterColor'
        ? '#f5f1e8'
        : palette.mode === 'clayWhite'
        ? palette.clothingPrimary
        : '#ffffff';
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)})">
        <path d="M-5.5 10 C-5.5 -2.5, 7.5 -2.5, 7.5 10" fill="none" stroke="${palette.ink}" stroke-width="${Math.max(2, palette.strokeWidth)}" stroke-linecap="round"/>
        <rect x="-11" y="10" width="25" height="26" rx="4" fill="${fill}" ${propStroke(palette)}/>
        <line x1="-7" y1="22" x2="10" y2="22" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 0.7).toFixed(2)}"/>
      </g>
    `;
  },

  coffeeCup: (rig, palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    const cupBody = palette.mode === 'clayWhite' ? palette.clothingSecondary : '#ffffff';
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)}) rotate(${fmt(rig.propAngle)})">
        <path d="M-6 -6 L6 -6 L4.5 10 L-4.5 10 Z" fill="${cupBody}" ${propStroke(palette, palette.detailStrokeWidth)}/>
        <line x1="-7" y1="-6" x2="7" y2="-6" stroke="${fill}" stroke-width="${Math.max(2.2, palette.strokeWidth)}" stroke-linecap="round"/>
      </g>
    `;
  },

  teaCup: (rig, palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)}) rotate(${fmt(rig.propAngle)})">
        <path d="M-7 -3 Q0 8 7 -3 Z" fill="${fill}" ${propStroke(palette, palette.detailStrokeWidth)}/>
        <line x1="-8" y1="6" x2="8" y2="6" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linecap="round"/>
      </g>
    `;
  },

  camera: (rig, palette) => {
    const dx = fmt(rig.neckBase.x - 100);
    const dy = fmt(rig.neckBase.y - 140);
    const lean = fmt(rig.spineLean);
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    const lens = palette.mode === 'clayWhite' ? palette.clothingSecondary : '#ffffff';
    const ns = rig.metrics.neckScale;
    return `
      <g transform="translate(${dx}, ${dy}) rotate(${lean}, 100, 140)">
        <path d="M${fmt(100 - 15 * ns)} 140 L100 184 L${fmt(100 + 15 * ns)} 140" fill="none" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}"/>
        <rect x="87" y="180" width="26" height="17" rx="3" fill="${fill}" ${propStroke(palette)}/>
        <circle cx="100" cy="188.5" r="5" fill="${lens}" ${propStroke(palette, palette.detailStrokeWidth)}/>
      </g>
    `;
  },

  jadePendant: (rig, palette) => {
    const dx = fmt(rig.neckBase.x - 100);
    const dy = fmt(rig.neckBase.y - 140);
    const lean = fmt(rig.spineLean);
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    const inner = palette.mode === 'clayWhite' ? palette.clothingSecondary : '#ffffff';
    const dw = palette.detailStrokeWidth;
    const ns = rig.metrics.neckScale;
    return `
      <g transform="translate(${dx}, ${dy}) rotate(${lean}, 100, 140)">
        <path d="M${fmt(100 - 10 * ns)} 140 L100 162 L${fmt(100 + 10 * ns)} 140" fill="none" stroke="${palette.ink}" stroke-width="${(dw * 0.78).toFixed(2)}"/>
        <circle cx="100" cy="167" r="6.2" fill="${fill}" ${propStroke(palette, dw * 0.92)}/>
        <circle cx="100" cy="167" r="2.1" fill="${inner}" ${propStroke(palette, dw * 0.68)}/>
      </g>
    `;
  },

  foldingFan: (rig, palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    const fanLeaf =
      palette.mode === 'characterColor'
        ? '#fef3c7'
        : palette.mode === 'clayWhite'
        ? palette.clothingSecondary
        : '#ffffff';
    const dw = palette.detailStrokeWidth;
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)}) rotate(${fmt(rig.propAngle - 24)})">
        <path d="M0 0 L-18 -18 A25 25 0 0 1 18 -18 Z" fill="${fanLeaf}" ${propStroke(palette, dw)}/>
        <line x1="0" y1="0" x2="0" y2="-24" stroke="${palette.ink}" stroke-width="${(dw * 0.7).toFixed(2)}"/>
        <line x1="0" y1="0" x2="-18" y2="-18" stroke="${fill}" stroke-width="${Math.max(2, palette.strokeWidth)}"/>
        <line x1="0" y1="0" x2="18" y2="-18" stroke="${fill}" stroke-width="${Math.max(2, palette.strokeWidth)}"/>
      </g>
    `;
  },

  scrollProp: (rig, palette) => {
    const paperFill =
      palette.mode === 'characterColor'
        ? '#f5f1e8'
        : palette.mode === 'clayWhite'
        ? palette.clothingSecondary
        : '#ffffff';
    const rollerFill =
      palette.mode === 'characterColor'
        ? '#78350f'
        : palette.mode === 'clayWhite'
        ? palette.shoe
        : '#ffffff';
    const tieFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    const dw = palette.detailStrokeWidth;
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)}) rotate(${fmt(rig.propAngle - 16)})">
        <rect x="-4" y="-17" width="8" height="34" rx="2.5" fill="${paperFill}" ${propStroke(palette, dw)}/>
        <rect x="-5" y="-21" width="10" height="4.5" rx="1.8" fill="${rollerFill}" ${propStroke(palette, dw * 0.85)}/>
        <rect x="-5" y="16.5" width="10" height="4.5" rx="1.8" fill="${rollerFill}" ${propStroke(palette, dw * 0.85)}/>
        <rect x="-4.5" y="-2.5" width="9" height="5" rx="1.5" fill="${tieFill}" ${propStroke(palette, dw * 0.8)}/>
        <path d="M2 2.5 L6 9" stroke="${palette.ink}" stroke-width="${(dw * 0.8).toFixed(2)}" stroke-linecap="round"/>
      </g>
    `;
  },

  // 森系自然：藤编野花采摘篮
  herbBasket: (rig, palette) => {
    const isColor = palette.mode === 'characterColor';
    const basketFill = isColor ? '#d6b382' : palette.mode === 'clayWhite' ? palette.clothingSecondary : '#ffffff';
    const leafFill = isColor ? palette.accessory : palette.mode === 'clayWhite' ? palette.accessory : '#ffffff';
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)})">
        <path d="M-7 10 C-7 -2, 8 -2, 8 10" fill="none" stroke="${palette.ink}" stroke-width="${Math.max(2, palette.strokeWidth)}" stroke-linecap="round"/>
        <ellipse cx="-3" cy="9" rx="5" ry="3.2" fill="${leafFill}" ${propStroke(palette, 1.4)}/>
        <ellipse cx="4.5" cy="9.5" rx="4.5" ry="3.0" fill="${leafFill}" ${propStroke(palette, 1.4)}/>
        <path d="M-12 10 L13 10 L10 31 Q0.5 34 -9 31 Z" fill="${basketFill}" ${propStroke(palette)}/>
        <line x1="-10" y1="18" x2="11" y2="18" stroke="${palette.ink}" stroke-opacity="0.35" stroke-width="1.4"/>
      </g>
    `;
  },

  // 日系清新：帆布通勤双肩/单肩书包
  canvasSchoolBag: (rig, palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    const flap = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)})">
        <path d="M-6 8 C-6 -4, 7 -4, 7 8" fill="none" stroke="${palette.ink}" stroke-width="${Math.max(2, palette.strokeWidth)}" stroke-linecap="round"/>
        <rect x="-13" y="8" width="26" height="24" rx="3" fill="${fill}" ${propStroke(palette)}/>
        <path d="M-13 8 L13 8 L13 18 Q0 21 -13 18 Z" fill="${flap}" ${propStroke(palette, palette.detailStrokeWidth)}/>
      </g>
    `;
  },

  // 二次元：偶像舞台无线麦克风
  idolMic: (rig, palette) => {
    const headFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    const gripFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.ink;
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)}) rotate(${fmt(rig.propAngle - 20)})">
        <rect x="-2.2" y="-3" width="4.4" height="17" rx="1.6" fill="${gripFill}" ${propStroke(palette, 1.5)}/>
        <circle cx="0" cy="-7.5" r="5.0" fill="${headFill}" ${propStroke(palette, 1.8)}/>
        <line x1="-4.5" y1="-7.5" x2="4.5" y2="-7.5" stroke="${palette.ink}" stroke-width="1.3"/>
      </g>
    `;
  },

  // Y2K 千禧风：银星金属锁骨颈链
  starChoker: (rig, palette) => {
    const dx = fmt(rig.neckBase.x - 100);
    const dy = fmt(rig.neckBase.y - 140);
    const lean = fmt(rig.spineLean);
    const ns = rig.metrics.neckScale;
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    return `
      <g transform="translate(${dx}, ${dy}) rotate(${lean}, 100, 140)">
        <path d="M${fmt(100 - 11.5 * ns)} 135 Q100 140 ${fmt(100 + 11.5 * ns)} 135" fill="none" stroke="${palette.ink}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M100 137.5 L101.6 141.5 L105.5 142 L102.3 144.4 L103.2 148.2 L100 146 L96.8 148.2 L97.7 144.4 L94.5 142 L98.4 141.5 Z" fill="${fill}" ${propStroke(palette, 1.3)}/>
      </g>
    `;
  },

  // Y2K 千禧风：翻盖彩色手机
  flipPhone: (rig, palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    const screen = palette.mode === 'characterColor' ? '#38bdf8' : palette.clothingSecondary;
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)}) rotate(${fmt(rig.propAngle - 12)})">
        <rect x="-5.5" y="-12" width="11" height="10" rx="2" fill="${fill}" ${propStroke(palette, 1.7)}/>
        <rect x="-3.8" y="-10" width="7.6" height="6.5" rx="1" fill="${screen}"/>
        <rect x="-5.5" y="-1.5" width="11" height="11.5" rx="2" fill="${fill}" ${propStroke(palette, 1.7)}/>
      </g>
    `;
  },

  // Y2K 千禧风：金属腋下/迷你链条包
  metallicMiniBag: (rig, palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)})">
        <path d="M-6 8 C-6 -2, 7 -2, 7 8" fill="none" stroke="${palette.ink}" stroke-width="2.2" stroke-dasharray="2 2" stroke-linecap="round"/>
        <path d="M-11 8 L12 8 L14 23 L-13 23 Z" fill="${fill}" ${propStroke(palette)}/>
        <circle cx="0.5" cy="14" r="2.2" fill="${palette.clothingSecondary}"/>
      </g>
    `;
  },

  // 扁平插画：几何纯色块托特包
  flatGeoTote: (rig, palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)})">
        <path d="M-5.5 10 C-5.5 -2, 6.5 -2, 6.5 10" fill="none" stroke="${palette.ink}" stroke-width="2.8" stroke-linecap="round"/>
        <rect x="-12" y="10" width="25" height="27" rx="3" fill="${fill}" ${propStroke(palette)}/>
        <circle cx="0.5" cy="23.5" r="5.5" fill="${palette.clothingPrimary}"/>
      </g>
    `;
  },

  // 韩系时尚：菱格链条迷你手袋
  quiltedMiniBag: (rig, palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)})">
        <path d="M-5.5 9 C-5.5 -2, 6.5 -2, 6.5 9" fill="none" stroke="${palette.ink}" stroke-width="2.0" stroke-linecap="round"/>
        <rect x="-11" y="9" width="23" height="19" rx="3.5" fill="${fill}" ${propStroke(palette)}/>
        ${isFlat ? '' : `<path d="M-8 13 L8 25 M8 13 L-8 25" stroke="${palette.ink}" stroke-opacity="0.24" stroke-width="1.2"/>`}
        <rect x="-2" y="15" width="4" height="2.6" rx="0.8" fill="${palette.clothingSecondary}"/>
      </g>
    `;
  },

  // 韩系时尚：透明杯装冰美式
  icedAmericano: (rig, palette) => {
    const cup = palette.mode === 'clayWhite' ? palette.clothingSecondary : '#ffffff';
    const coffee = palette.mode === 'characterColor' ? '#451a03' : palette.mode === 'clayWhite' ? palette.shoe : '#ffffff';
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)}) rotate(${fmt(rig.propAngle)})">
        <line x1="2" y1="-13" x2="0" y2="-6" stroke="${palette.accessory}" stroke-width="2.0" stroke-linecap="round"/>
        <path d="M-6 -6 L6 -6 L4.6 11 L-4.6 11 Z" fill="${cup}" ${propStroke(palette, palette.detailStrokeWidth)}/>
        <path d="M-5.3 -1 L5.3 -1 L4.5 10.2 L-4.5 10.2 Z" fill="${coffee}"/>
      </g>
    `;
  },
};

