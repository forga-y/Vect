import {
  hashPathId,
  type BrowStyleId,
  type EyeStyleId,
  type SimpleSvgPartRenderer,
} from '@vectorkit/character-kit';

export const EYE_RENDERERS: Record<EyeStyleId, SimpleSvgPartRenderer> = {
  gentleSmile: (palette) => {
    const sw = palette.detailStrokeWidth;
    return `
      <path d="M79.5 88 C82 83, 88 83, 90.5 88" fill="none" stroke="${palette.ink}" stroke-width="${(sw * 1.12).toFixed(2)}" stroke-linecap="round"/>
      <path d="M109.5 88 C112 83, 118 83, 120.5 88" fill="none" stroke="${palette.ink}" stroke-width="${(sw * 1.12).toFixed(2)}" stroke-linecap="round"/>
    `;
  },
  crescentSmile: (palette) => {
    const sw = palette.detailStrokeWidth;
    return `
      <path d="M79 87.2 C82.2 83.8, 87.8 83.8, 91 87.2" fill="none" stroke="${palette.ink}" stroke-width="${(sw * 1.1).toFixed(2)}" stroke-linecap="round"/>
      <path d="M109 87.2 C112.2 83.8, 117.8 83.8, 121 87.2" fill="none" stroke="${palette.ink}" stroke-width="${(sw * 1.1).toFixed(2)}" stroke-linecap="round"/>
    `;
  },
  phoenixSlant: (palette) => {
    const ink = palette.ink;
    const sw = palette.detailStrokeWidth;
    const isSketch = palette.mode === 'lineSketch';
    return `
      <path d="M76.5 84.8 C80.5 82.8, 87.2 83.0, 91.2 85.8" fill="none" stroke="${ink}" stroke-width="${(sw * 1.08).toFixed(2)}" stroke-linecap="round"/>
      <circle cx="85.2" cy="87.2" r="3.2" fill="${ink}"/>
      ${!isSketch ? `<circle cx="86.2" cy="86.0" r="1.05" fill="#ffffff"/>` : ''}
      <path d="M123.5 84.8 C119.5 82.8, 112.8 83.0, 108.8 85.8" fill="none" stroke="${ink}" stroke-width="${(sw * 1.08).toFixed(2)}" stroke-linecap="round"/>
      <circle cx="114.8" cy="87.2" r="3.2" fill="${ink}"/>
      ${!isSketch ? `<circle cx="115.8" cy="86.0" r="1.05" fill="#ffffff"/>` : ''}
    `;
  },
  almondLuminous: (palette) => {
    const ink = palette.ink;
    const sw = palette.detailStrokeWidth;
    return `
      <path d="M78.5 85.4 C82.2 82.0, 88.0 82.2, 91.2 85.6" fill="none" stroke="${ink}" stroke-width="${(sw * 1.05).toFixed(2)}" stroke-linecap="round"/>
      <circle cx="85" cy="87.4" r="3.6" fill="${ink}"/>
      <circle cx="86.2" cy="86.0" r="1.2" fill="#ffffff"/>
      <path d="M121.5 85.4 C117.8 82.0, 112.0 82.2, 108.8 85.6" fill="none" stroke="${ink}" stroke-width="${(sw * 1.05).toFixed(2)}" stroke-linecap="round"/>
      <circle cx="115" cy="87.4" r="3.6" fill="${ink}"/>
      <circle cx="116.2" cy="86.0" r="1.2" fill="#ffffff"/>
    `;
  },
  sereneClear: (palette) => {
    const ink = palette.ink;
    const sw = palette.detailStrokeWidth;
    const isSketch = palette.mode === 'lineSketch';
    return `
      <path d="M79 85.4 Q85 83.2 91 85.6" fill="none" stroke="${ink}" stroke-width="${(sw * 1.02).toFixed(2)}" stroke-linecap="round"/>
      <circle cx="85" cy="87.6" r="3.0" fill="${ink}"/>
      ${!isSketch ? `<circle cx="85.9" cy="86.5" r="0.95" fill="#ffffff"/>` : ''}
      <path d="M121 85.4 Q115 83.2 109 85.6" fill="none" stroke="${ink}" stroke-width="${(sw * 1.02).toFixed(2)}" stroke-linecap="round"/>
      <circle cx="115" cy="87.6" r="3.0" fill="${ink}"/>
      ${!isSketch ? `<circle cx="115.9" cy="86.5" r="0.95" fill="#ffffff"/>` : ''}
    `;
  },
  softDusk: (palette) => {
    const ink = palette.ink;
    const sw = palette.detailStrokeWidth;
    return `
      <path d="M79.2 85.6 C82.5 82.8, 87.5 82.8, 90.8 85.6" fill="none" stroke="${ink}" stroke-width="${sw.toFixed(2)}" stroke-linecap="round"/>
      <circle cx="85" cy="87.6" r="3.1" fill="${ink}"/>
      <circle cx="86" cy="86.4" r="1.0" fill="#ffffff"/>
      <path d="M81.5 91.5 Q85 92.6 88.5 91.5" fill="none" stroke="${ink}" stroke-opacity="0.32" stroke-width="${(sw * 0.72).toFixed(2)}" stroke-linecap="round"/>
      <path d="M109.2 85.6 C112.5 82.8, 117.5 82.8, 120.8 85.6" fill="none" stroke="${ink}" stroke-width="${sw.toFixed(2)}" stroke-linecap="round"/>
      <circle cx="115" cy="87.6" r="3.1" fill="${ink}"/>
      <circle cx="116" cy="86.4" r="1.0" fill="#ffffff"/>
      <path d="M111.5 91.5 Q115 92.6 118.5 91.5" fill="none" stroke="${ink}" stroke-opacity="0.32" stroke-width="${(sw * 0.72).toFixed(2)}" stroke-linecap="round"/>
    `;
  },
  sparkleOval: (palette) => `
    <ellipse cx="85" cy="87" rx="3.4" ry="4.5" fill="${palette.ink}"/>
    <ellipse cx="115" cy="87" rx="3.4" ry="4.5" fill="${palette.ink}"/>
    <circle cx="86.2" cy="85.4" r="1.2" fill="#ffffff"/>
    <circle cx="116.2" cy="85.4" r="1.2" fill="#ffffff"/>
  `,
  sideGlance: (palette) => `
    <ellipse cx="85" cy="87" rx="4.2" ry="3.5" fill="#ffffff" stroke="${palette.ink}" stroke-width="2.1"/>
    <circle cx="86.5" cy="87" r="2.0" fill="${palette.ink}"/>
    <ellipse cx="115" cy="87" rx="4.2" ry="3.5" fill="#ffffff" stroke="${palette.ink}" stroke-width="2.1"/>
    <circle cx="116.5" cy="87" r="2.0" fill="${palette.ink}"/>
  `,
  relaxedLids: (palette) => {
    const sw = palette.detailStrokeWidth;
    return `
      <path d="M79 85.8 Q85 84.2 91 85.8" fill="none" stroke="${palette.ink}" stroke-width="${(sw * 1.04).toFixed(2)}" stroke-linecap="round"/>
      <circle cx="85" cy="88.3" r="2.8" fill="${palette.ink}"/>
      <path d="M109 85.8 Q115 84.2 121 85.8" fill="none" stroke="${palette.ink}" stroke-width="${(sw * 1.04).toFixed(2)}" stroke-linecap="round"/>
      <circle cx="115" cy="88.3" r="2.8" fill="${palette.ink}"/>
    `;
  },
  wink: (palette) => {
    const sw = palette.detailStrokeWidth;
    return `
      <circle cx="85" cy="87" r="3.2" fill="${palette.ink}"/>
      <circle cx="86" cy="85.8" r="1.0" fill="#ffffff"/>
      <path d="M110 88 C112 83, 118 83, 120 88" fill="none" stroke="${palette.ink}" stroke-width="${(sw * 1.12).toFixed(2)}" stroke-linecap="round"/>
    `;
  },
  wideCurious: (palette) => `
    <circle cx="85" cy="87" r="3.9" fill="${palette.ink}"/>
    <circle cx="115" cy="87" r="3.9" fill="${palette.ink}"/>
    <circle cx="86.2" cy="85.5" r="1.25" fill="#ffffff"/>
    <circle cx="116.2" cy="85.5" r="1.25" fill="#ffffff"/>
  `,
  calmDots: (palette) => `
    <circle cx="85" cy="87" r="3.1" fill="${palette.ink}"/>
    <circle cx="115" cy="87" r="3.1" fill="${palette.ink}"/>
  `,

  // 二次元：大眼双高光渐变虹膜 + 翘睫上眼线 + 双眼皮微弧
  animeLuminous: (palette, defs) => {
    const ink = palette.ink;
    const isColor = palette.mode === 'characterColor';
    const irisBot = isColor ? palette.accessory : palette.mode === 'clayWhite' ? '#d4d4d8' : '#e4e4e7';
    const irisTop = ink;
    const rawKey = hashPathId(`anime-iris-${irisTop}-${irisBot}-${palette.mode}`);
    const gradId = defs
      ? defs.registerLinearGradient({
          key: rawKey,
          colors: [irisTop, irisTop, irisBot],
          angleDeg: 180,
        })
      : rawKey;
    const inlineDef = defs
      ? ''
      : `<defs><linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${irisTop}"/><stop offset="52%" stop-color="${irisTop}"/><stop offset="100%" stop-color="${irisBot}"/></linearGradient></defs>`;
    const sw = palette.detailStrokeWidth;
    return `
      ${inlineDef}
      <g>
        <ellipse cx="84.5" cy="86.8" rx="6.6" ry="6.2" fill="#ffffff"/>
        <ellipse cx="84.8" cy="87.2" rx="4.6" ry="5.3" fill="${isColor ? `url(#${gradId})` : ink}" stroke="${ink}" stroke-width="0.9"/>
        <circle cx="84.8" cy="87.4" r="2.0" fill="${ink}"/>
        <path d="M77.0 83.2 C80.5 79.4, 88.5 79.4, 91.8 83.8" fill="none" stroke="${ink}" stroke-width="${(sw * 1.45).toFixed(2)}" stroke-linecap="round"/>
        <path d="M76.0 81.8 L78.8 83.4" fill="none" stroke="${ink}" stroke-width="${(sw * 1.0).toFixed(2)}" stroke-linecap="round"/>
        <path d="M79.6 78.2 Q84.5 76.6 89.5 78.6" fill="none" stroke="${ink}" stroke-opacity="0.45" stroke-width="${(sw * 0.65).toFixed(2)}" stroke-linecap="round"/>
        <path d="M81.2 92.6 Q85 93.4 88.6 92.6" fill="none" stroke="${ink}" stroke-opacity="0.55" stroke-width="${(sw * 0.72).toFixed(2)}" stroke-linecap="round"/>
        <circle cx="82.6" cy="84.6" r="1.85" fill="#ffffff"/>
        <circle cx="86.6" cy="89.4" r="0.95" fill="#ffffff"/>

        <ellipse cx="115.5" cy="86.8" rx="6.6" ry="6.2" fill="#ffffff"/>
        <ellipse cx="115.2" cy="87.2" rx="4.6" ry="5.3" fill="${isColor ? `url(#${gradId})` : ink}" stroke="${ink}" stroke-width="0.9"/>
        <circle cx="115.2" cy="87.4" r="2.0" fill="${ink}"/>
        <path d="M123.0 83.2 C119.5 79.4, 111.5 79.4, 108.2 83.8" fill="none" stroke="${ink}" stroke-width="${(sw * 1.45).toFixed(2)}" stroke-linecap="round"/>
        <path d="M124.0 81.8 L121.2 83.4" fill="none" stroke="${ink}" stroke-width="${(sw * 1.0).toFixed(2)}" stroke-linecap="round"/>
        <path d="M120.4 78.2 Q115.5 76.6 110.5 78.6" fill="none" stroke="${ink}" stroke-opacity="0.45" stroke-width="${(sw * 0.65).toFixed(2)}" stroke-linecap="round"/>
        <path d="M118.8 92.6 Q115 93.4 111.4 92.6" fill="none" stroke="${ink}" stroke-opacity="0.55" stroke-width="${(sw * 0.72).toFixed(2)}" stroke-linecap="round"/>
        <circle cx="113.0" cy="84.6" r="1.85" fill="#ffffff"/>
        <circle cx="117.0" cy="89.4" r="0.95" fill="#ffffff"/>
      </g>
    `;
  },

  // 二次元：少年/御姐冷峻锐眼
  animeSharpCool: (palette, defs) => {
    const ink = palette.ink;
    const isColor = palette.mode === 'characterColor';
    const irisBot = isColor ? palette.accessory : '#d4d4d8';
    const rawKey = hashPathId(`anime-sharp-${ink}-${irisBot}-${palette.mode}`);
    const gradId = defs
      ? defs.registerLinearGradient({
          key: rawKey,
          colors: [ink, irisBot],
          angleDeg: 180,
        })
      : rawKey;
    const inlineDef = defs
      ? ''
      : `<defs><linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${ink}"/><stop offset="100%" stop-color="${irisBot}"/></linearGradient></defs>`;
    const sw = palette.detailStrokeWidth;
    return `
      ${inlineDef}
      <g>
        <path d="M77.5 84.5 L91.8 86.2 L89.5 90.4 L78.8 89.8 Z" fill="#ffffff"/>
        <ellipse cx="85" cy="87.2" rx="3.8" ry="3.7" fill="${isColor ? `url(#${gradId})` : ink}"/>
        <circle cx="85" cy="87.2" r="1.6" fill="${ink}"/>
        <circle cx="83.6" cy="85.8" r="1.25" fill="#ffffff"/>
        <path d="M76.5 83.2 C81.5 82.8, 88.0 83.8, 92.2 86.2" fill="none" stroke="${ink}" stroke-width="${(sw * 1.4).toFixed(2)}" stroke-linecap="round"/>
        <path d="M79.2 90.4 Q85.0 91.2 90.2 90.2" fill="none" stroke="${ink}" stroke-opacity="0.55" stroke-width="${(sw * 0.72).toFixed(2)}" stroke-linecap="round"/>

        <path d="M122.5 84.5 L108.2 86.2 L110.5 90.4 L121.2 89.8 Z" fill="#ffffff"/>
        <ellipse cx="115" cy="87.2" rx="3.8" ry="3.7" fill="${isColor ? `url(#${gradId})` : ink}"/>
        <circle cx="115" cy="87.2" r="1.6" fill="${ink}"/>
        <circle cx="113.6" cy="85.8" r="1.25" fill="#ffffff"/>
        <path d="M123.5 83.2 C118.5 82.8, 112.0 83.8, 107.8 86.2" fill="none" stroke="${ink}" stroke-width="${(sw * 1.4).toFixed(2)}" stroke-linecap="round"/>
        <path d="M120.8 90.4 Q115.0 91.2 109.8 90.2" fill="none" stroke="${ink}" stroke-opacity="0.55" stroke-width="${(sw * 0.72).toFixed(2)}" stroke-linecap="round"/>
      </g>
    `;
  },

  // 二次元：偶像星芒眨眼
  animeStarWink: (palette, defs) => {
    const ink = palette.ink;
    const isColor = palette.mode === 'characterColor';
    const irisBot = isColor ? palette.accessory : '#d4d4d8';
    const rawKey = hashPathId(`anime-star-${ink}-${irisBot}-${palette.mode}`);
    const gradId = defs
      ? defs.registerLinearGradient({
          key: rawKey,
          colors: [ink, irisBot],
          angleDeg: 180,
        })
      : rawKey;
    const inlineDef = defs
      ? ''
      : `<defs><linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${ink}"/><stop offset="100%" stop-color="${irisBot}"/></linearGradient></defs>`;
    const sw = palette.detailStrokeWidth;
    return `
      ${inlineDef}
      <g>
        <ellipse cx="84.8" cy="87" rx="6.2" ry="6.0" fill="#ffffff"/>
        <ellipse cx="85" cy="87.2" rx="4.5" ry="5.2" fill="${isColor ? `url(#${gradId})` : ink}" stroke="${ink}" stroke-width="0.9"/>
        <path d="M77.5 83.2 C81.0 79.4, 88.5 79.6, 91.5 83.8" fill="none" stroke="${ink}" stroke-width="${(sw * 1.42).toFixed(2)}" stroke-linecap="round"/>
        <path d="M85 84.4 L85.7 86.6 L87.8 87.2 L85.7 87.8 L85 90.0 L84.3 87.8 L82.2 87.2 L84.3 86.6 Z" fill="#ffffff"/>
        <circle cx="82.8" cy="84.6" r="1.4" fill="#ffffff"/>

        <path d="M109.2 87.5 C112.5 83.0, 118.2 83.2, 121.8 87.6" fill="none" stroke="${ink}" stroke-width="${(sw * 1.3).toFixed(2)}" stroke-linecap="round"/>
        <path d="M119.5 85.4 L123.0 84.2" fill="none" stroke="${ink}" stroke-width="${(sw * 0.95).toFixed(2)}" stroke-linecap="round"/>
      </g>
    `;
  },

  // 韩系时尚：清透卧蚕眼 + 柔和纤细睫线
  koreanClearAegyo: (palette) => {
    const ink = palette.ink;
    const sw = palette.detailStrokeWidth;
    const isColor = palette.mode === 'characterColor';
    return `
      <ellipse cx="84.8" cy="87.2" rx="5.2" ry="3.8" fill="${palette.mode === 'lineSketch' ? '#ffffff' : '#fffdf9'}"/>
      <circle cx="85" cy="87.3" r="3.45" fill="${ink}"/>
      <circle cx="83.9" cy="86.1" r="1.15" fill="#ffffff"/>
      <path d="M78.6 85.4 C82.0 82.6, 87.8 82.8, 91.2 85.8" fill="none" stroke="${ink}" stroke-width="${(sw * 1.15).toFixed(2)}" stroke-linecap="round"/>
      <path d="M80.8 92.2 Q85 93.8 89.2 92.2" fill="none" stroke="${isColor ? '#fda4af' : ink}" stroke-opacity="${isColor ? '0.68' : '0.32'}" stroke-width="${(sw * 0.78).toFixed(2)}" stroke-linecap="round"/>

      <ellipse cx="115.2" cy="87.2" rx="5.2" ry="3.8" fill="${palette.mode === 'lineSketch' ? '#ffffff' : '#fffdf9'}"/>
      <circle cx="115" cy="87.3" r="3.45" fill="${ink}"/>
      <circle cx="113.9" cy="86.1" r="1.15" fill="#ffffff"/>
      <path d="M121.4 85.4 C118.0 82.6, 112.2 82.8, 108.8 85.8" fill="none" stroke="${ink}" stroke-width="${(sw * 1.15).toFixed(2)}" stroke-linecap="round"/>
      <path d="M110.8 92.2 Q115 93.8 119.2 92.2" fill="none" stroke="${isColor ? '#fda4af' : ink}" stroke-opacity="${isColor ? '0.68' : '0.32'}" stroke-width="${(sw * 0.78).toFixed(2)}" stroke-linecap="round"/>
    `;
  },

  // 森系自然：温柔小鹿眸 + 柔和大高光
  moriGentleFawn: (palette) => {
    const ink = palette.ink;
    const sw = palette.detailStrokeWidth;
    return `
      <path d="M78.5 85.6 C81.8 82.0, 88.2 82.0, 91.2 85.8" fill="none" stroke="${ink}" stroke-width="${(sw * 1.15).toFixed(2)}" stroke-linecap="round"/>
      <path d="M80.5 80.4 Q85 79.0 89.5 80.6" fill="none" stroke="${ink}" stroke-opacity="0.4" stroke-width="${(sw * 0.65).toFixed(2)}" stroke-linecap="round"/>
      <ellipse cx="85" cy="87.5" rx="3.9" ry="4.2" fill="${ink}"/>
      <circle cx="83.8" cy="85.8" r="1.35" fill="#ffffff"/>
      <circle cx="86.4" cy="88.9" r="0.7" fill="#ffffff"/>

      <path d="M121.5 85.6 C118.2 82.0, 111.8 82.0, 108.8 85.8" fill="none" stroke="${ink}" stroke-width="${(sw * 1.15).toFixed(2)}" stroke-linecap="round"/>
      <path d="M119.5 80.4 Q115 79.0 110.5 80.6" fill="none" stroke="${ink}" stroke-opacity="0.4" stroke-width="${(sw * 0.65).toFixed(2)}" stroke-linecap="round"/>
      <ellipse cx="115" cy="87.5" rx="3.9" ry="4.2" fill="${ink}"/>
      <circle cx="113.8" cy="85.8" r="1.35" fill="#ffffff"/>
      <circle cx="116.4" cy="88.9" r="0.7" fill="#ffffff"/>
    `;
  },

  // Y2K 千禧风：挑尾猫系眼线 + 美瞳亮色虹膜
  y2kSirenWing: (palette) => {
    const ink = palette.ink;
    const sw = palette.detailStrokeWidth;
    const irisFill = palette.mode === 'characterColor' ? palette.accessory : ink;
    return `
      <path d="M77.5 85.4 L91.8 86.4 L89.5 90.2 L79.0 89.6 Z" fill="#ffffff"/>
      <circle cx="85.2" cy="87.2" r="3.4" fill="${irisFill}"/>
      <circle cx="85.2" cy="87.2" r="1.6" fill="${ink}"/>
      <circle cx="83.8" cy="85.8" r="1.2" fill="#ffffff"/>
      <path d="M74.0 82.2 L78.8 84.8 C82.5 83.2, 87.8 83.8, 91.6 86.2" fill="none" stroke="${ink}" stroke-width="${(sw * 1.48).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>

      <path d="M122.5 85.4 L108.2 86.4 L110.5 90.2 L121.0 89.6 Z" fill="#ffffff"/>
      <circle cx="114.8" cy="87.2" r="3.4" fill="${irisFill}"/>
      <circle cx="114.8" cy="87.2" r="1.6" fill="${ink}"/>
      <circle cx="113.4" cy="85.8" r="1.2" fill="#ffffff"/>
      <path d="M126.0 82.2 L121.2 84.8 C117.5 83.2, 112.2 83.8, 108.4 86.2" fill="none" stroke="${ink}" stroke-width="${(sw * 1.48).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>
    `;
  },

  // 扁平插画：纯色几何圆瞳（无繁杂反光与外轮廓，强调几何块面）
  flatGeoDot: (palette) => `
    <ellipse cx="85" cy="87" rx="3.4" ry="4.2" fill="${palette.ink}"/>
    <ellipse cx="115" cy="87" rx="3.4" ry="4.2" fill="${palette.ink}"/>
  `,

  // 扁平插画：极简几何弧线笑眼
  flatGeoArc: (palette) => {
    const sw = Math.max(2.2, palette.detailStrokeWidth * 1.3);
    return `
      <path d="M79 87.5 Q85 82.2 91 87.5" fill="none" stroke="${palette.ink}" stroke-width="${sw.toFixed(2)}" stroke-linecap="round"/>
      <path d="M109 87.5 Q115 82.2 121 87.5" fill="none" stroke="${palette.ink}" stroke-width="${sw.toFixed(2)}" stroke-linecap="round"/>
    `;
  },
};

export const BROW_RENDERERS: Record<BrowStyleId, SimpleSvgPartRenderer> = {
  raisedCurious: (palette) => `
    <path d="M78 76 C82 72, 88 72, 92 75" fill="none" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linecap="round"/>
    <path d="M108 73 C112 69, 118 69, 122 73" fill="none" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linecap="round"/>
  `,
  straightCalm: (palette) => `
    <path d="M78 76 Q85 75.2 92 76" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 1.02).toFixed(2)}" stroke-linecap="round"/>
    <path d="M108 76 Q115 75.2 122 76" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 1.02).toFixed(2)}" stroke-linecap="round"/>
  `,
  thickNatural: (palette) => `
    <path d="M77 76 C82 73, 88 73, 92 75" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 1.35).toFixed(2)}" stroke-linecap="round"/>
    <path d="M108 75 C112 73, 118 73, 123 76" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 1.35).toFixed(2)}" stroke-linecap="round"/>
  `,
  softTilt: (palette) => `
    <path d="M78 77 C83 74, 88 74, 91 75" fill="none" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linecap="round"/>
    <path d="M109 75 C112 74, 117 74, 122 77" fill="none" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linecap="round"/>
  `,
  willowLeaf: (palette) => `
    <path d="M77.5 76.5 Q85 72.2 91.5 75.5" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 0.88).toFixed(2)}" stroke-linecap="round"/>
    <path d="M122.5 76.5 Q115 72.2 108.5 75.5" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 0.88).toFixed(2)}" stroke-linecap="round"/>
  `,
  scholarStraight: (palette) => `
    <path d="M77.5 74.2 Q85 74.6 92 75.8" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 1.08).toFixed(2)}" stroke-linecap="round"/>
    <path d="M122.5 74.2 Q115 74.6 108 75.8" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 1.08).toFixed(2)}" stroke-linecap="round"/>
  `,
  naturalArc: (palette) => `
    <path d="M78 76 C82 73, 88 73, 92 76" fill="none" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linecap="round"/>
    <path d="M108 76 C112 73, 118 73, 122 76" fill="none" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linecap="round"/>
  `,
  animeDelicate: (palette) => `
    <path d="M77 73.8 C81.5 71.2, 87.5 71.4, 91.5 73.6" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 0.78).toFixed(2)}" stroke-linecap="round"/>
    <path d="M123 73.8 C118.5 71.2, 112.5 71.4, 108.5 73.6" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 0.78).toFixed(2)}" stroke-linecap="round"/>
  `,
  y2kHighArch: (palette) => `
    <path d="M76.5 76.2 Q84.5 70.0 91.8 74.5" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 0.76).toFixed(2)}" stroke-linecap="round"/>
    <path d="M123.5 76.2 Q115.5 70.0 108.2 74.5" fill="none" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 0.76).toFixed(2)}" stroke-linecap="round"/>
  `,
  flatCleanBlock: (palette) => {
    const fill = palette.mode === 'lineSketch' ? palette.ink : palette.mode === 'clayWhite' ? palette.ink : palette.hair;
    return `
      <rect x="77.5" y="72.8" width="14.5" height="3.6" rx="1.8" transform="rotate(-4 84 74.6)" fill="${fill}"/>
      <rect x="108" y="72.8" width="14.5" height="3.6" rx="1.8" transform="rotate(4 116 74.6)" fill="${fill}"/>
    `;
  },
};

