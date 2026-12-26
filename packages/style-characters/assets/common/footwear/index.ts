import type {
  CharacterPalette,
  PoseRig,
  ShoeStyleId,
  SimpleSvgPartRenderer,
} from '@vectorkit/character-kit';

function shoeStroke(palette: CharacterPalette, width = palette.strokeWidth): string {
  if (palette.outlineMode === 'none' || width <= 0) return '';
  return `stroke="${palette.ink}" stroke-width="${width.toFixed(2)}" stroke-linejoin="round"`;
}

export const SHOE_SHAPE_RENDERERS: Record<ShoeStyleId, SimpleSvgPartRenderer> = {
  whiteSneakers: (palette) => {
    const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const bodyFill = palette.mode === 'characterColor' ? '#ffffff' : palette.shoe;
    const soleFill = palette.mode === 'clayWhite' ? palette.clothingSecondary : '#ffffff';
    return `
      <path d="M-7.5 -2 L6.5 -2 C8.5 2.5, 13.5 4.8, 16.2 7.5 C17.4 8.8, 17.2 12, 14.2 12 L-8.2 12 C-9.4 12, -9.2 7, -7.5 -2 Z" fill="${bodyFill}" ${shoeStroke(palette)}/>
      <path d="M-8.6 9.2 L16.2 9.2 C16.4 11.4, 15.6 12.6, 13.6 12.6 L-8.6 12.6 Z" fill="${soleFill}" ${shoeStroke(palette, dw * 0.9)}/>
      ${isFlat ? '' : `<line x1="2.5" y1="2.2" x2="7.5" y2="4.2" stroke="${ink}" stroke-width="${(dw * 0.85).toFixed(2)}" stroke-linecap="round"/>`}
    `;
  },
  boots: (palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.shoe;
    return `
      <path d="M-7.8 -10 L6.8 -10 L7.2 -1 C9.2 2.8, 13.8 5.2, 16.0 7.8 C17.0 9.0, 16.8 12.4, 13.8 12.4 L-8.4 12.4 Z" fill="${fill}" ${shoeStroke(palette)}/>
      <path d="M-8.6 9.8 L15.6 9.8 L15.0 13.0 L-8.6 13.0 Z" fill="${palette.ink}"/>
    `;
  },
  clothFlats: (palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.shoe;
    const soleFill = palette.mode === 'clayWhite' ? palette.clothingSecondary : '#ffffff';
    const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
    return `
      <path d="M-7.2 -1.8 C-2.2 2.6, 5.5 5.2, 15.2 7.8 C16.6 8.4, 16.6 12.0, 13.5 12.0 L-8.2 12.0 C-9.2 11.0, -8.8 5.8, -7.2 -1.8 Z" fill="${fill}" ${shoeStroke(palette)}/>
      <path d="M-8.4 9.5 L15.0 9.5 L14.4 12.6 L-8.4 12.6 Z" fill="${soleFill}" ${shoeStroke(palette, palette.detailStrokeWidth * 0.85)}/>
      ${isFlat ? '' : `<path d="M-4.2 0.8 L3.2 5.0" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linecap="round"/>`}
    `;
  },
  silkMules: (palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.shoe;
    return `
      <path d="M-6.8 -2.0 L6.2 -2.0 L6.8 1.5 C9.2 4.2, 13.5 6.4, 15.8 8.6 C16.8 9.8, 16.4 12.2, 13.5 12.2 L-7.6 12.2 Z" fill="${palette.skin}" ${shoeStroke(palette, palette.strokeWidth * 0.92)}/>
      <path d="M-0.5 2.4 C4.8 4.8, 11.8 6.4, 15.8 8.6 C16.8 9.8, 16.4 12.2, 13.5 12.2 L-1.2 12.2 Z" fill="${fill}" ${shoeStroke(palette)}/>
    `;
  },
  bareMinimal: (palette) => `
    <path d="M-6.5 -2.0 L6.0 -2.0 C7.5 2.5, 12.4 6.2, 14.8 8.8 C15.6 10.2, 14.8 12.2, 12.2 12.2 L-7.4 12.2 Z" fill="${palette.skin}" ${shoeStroke(palette, palette.strokeWidth * 0.92)}/>
  `,
  pennyLoafers: (palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.shoe;
    const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
    return `
      <path d="M-7.5 -2.0 L6.5 -2.0 C8.2 2.4, 13.2 4.8, 15.8 7.6 C16.8 9.0, 16.5 12.0, 13.6 12.0 L-8.2 12.0 C-9.2 11.4, -9.0 6.5, -7.5 -2.0 Z" fill="${fill}" ${shoeStroke(palette)}/>
      <path d="M-8.5 9.8 L15.4 9.8 L14.8 12.8 L-8.5 12.8 Z" fill="${palette.ink}"/>
      ${isFlat ? '' : `<path d="M2.2 3.2 L7.6 4.8" stroke="${palette.ink}" stroke-opacity="0.45" stroke-width="${(palette.detailStrokeWidth * 0.85).toFixed(2)}" stroke-linecap="round"/>`}
    `;
  },
  maryJaneFlats: (palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.shoe;
    return `
      <path d="M-7.2 -2.0 L6.4 -2.0 L7.0 2.0 C9.5 4.8, 13.5 6.4, 15.6 8.4 C16.8 9.6, 16.5 12.2, 13.6 12.2 L-8.0 12.2 Z" fill="${palette.skin}" ${shoeStroke(palette, palette.strokeWidth * 0.88)}/>
      <path d="M-8.0 5.5 C-3.0 8.5, 4.0 8.2, 8.2 5.2 C11.5 6.2, 14.5 7.2, 15.6 8.4 C16.8 9.6, 16.5 12.2, 13.6 12.2 L-8.0 12.2 Z" fill="${fill}" ${shoeStroke(palette)}/>
      <line x1="-2.5" y1="2.4" x2="6.6" y2="2.4" stroke="${fill}" stroke-width="2.8" stroke-linecap="round"/>
      ${palette.outlineMode === 'none' ? '' : `<line x1="-2.5" y1="2.4" x2="6.6" y2="2.4" stroke="${palette.ink}" stroke-width="1.4" stroke-linecap="round"/>`}
    `;
  },
  platformBoots: (palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.shoe;
    const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
    return `
      <path d="M-8.4 -13 L7.4 -13 L8.0 -1.5 C10.4 2.4, 14.5 4.6, 16.8 7.6 C17.6 9.0, 17.4 12.2, 14.2 12.2 L-8.8 12.2 Z" fill="${fill}" ${shoeStroke(palette)}/>
      <path d="M-9.2 9.4 L17.0 9.4 L16.2 14.8 L-9.2 14.8 Z" fill="${palette.ink}"/>
      ${isFlat ? '' : `<line x1="-2.2" y1="-9" x2="4.2" y2="-9" stroke="${palette.accessory}" stroke-width="1.8" stroke-linecap="round"/><line x1="-2.2" y1="-5" x2="4.2" y2="-5" stroke="${palette.accessory}" stroke-width="1.8" stroke-linecap="round"/>`}
    `;
  },
  canvasSneakers: (palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.shoe;
    const toeFill = palette.mode === 'clayWhite' ? palette.clothingSecondary : '#ffffff';
    return `
      <path d="M-7.5 -2 L6.5 -2 C8.5 2.5, 13.5 4.8, 16.2 7.5 C17.4 8.8, 17.2 12, 14.2 12 L-8.2 12 C-9.4 12, -9.2 7, -7.5 -2 Z" fill="${fill}" ${shoeStroke(palette)}/>
      <path d="M10.2 6.8 C13.5 6.8, 16.2 8.2, 16.8 10.2 L16.2 12.4 L10.2 12.4 Z" fill="${toeFill}" ${shoeStroke(palette, palette.detailStrokeWidth * 0.8)}/>
      <path d="M-8.6 9.4 L16.2 9.4 C16.4 11.4, 15.6 12.6, 13.6 12.6 L-8.6 12.6 Z" fill="${toeFill}" ${shoeStroke(palette, palette.detailStrokeWidth * 0.85)}/>
    `;
  },
  koreanHeelBoots: (palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.shoe;
    return `
      <path d="M-7.2 -11 L6.2 -11 L6.8 -1 C9.2 3.0, 14.2 5.4, 16.8 8.0 C17.6 9.2, 17.2 11.8, 14.0 11.8 L-2.5 11.8 L-3.6 13.4 L-7.6 13.4 Z" fill="${fill}" ${shoeStroke(palette)}/>
      <rect x="-7.4" y="10.2" width="4.2" height="3.4" rx="0.8" fill="${palette.ink}"/>
    `;
  },
  flatGeoShoes: (palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.shoe;
    return `
      <path d="M-7.6 -1.5 L6.4 -1.5 C8.5 2.5, 14.0 4.5, 16.6 8.2 C17.2 9.4, 16.8 12.4, 13.8 12.4 L-8.2 12.4 Z" fill="${fill}" ${shoeStroke(palette)}/>
      <rect x="-8.4" y="10.0" width="24.5" height="2.8" rx="1.4" fill="${palette.ink}"/>
    `;
  },
};

export function renderShoes(
  style: ShoeStyleId,
  rig: PoseRig,
  palette: CharacterPalette
): string {
  const shapeRenderer = SHOE_SHAPE_RENDERERS[style] ?? SHOE_SHAPE_RENDERERS.pennyLoafers;
  const shape = shapeRenderer(palette);
  const s = Math.max(1.08, Math.min(1.26, 1.15 * (0.82 + 0.18 * rig.metrics.limbScale)));
  const sx = s.toFixed(2);
  const nsx = (-s).toFixed(2);
  return `
    <g transform="translate(${rig.ankleL.x.toFixed(1)}, ${rig.ankleL.y.toFixed(1)}) rotate(${rig.footAngleL.toFixed(1)}) scale(${nsx}, ${sx})">
      ${shape}
    </g>
    <g transform="translate(${rig.ankleR.x.toFixed(1)}, ${rig.ankleR.y.toFixed(1)}) rotate(${rig.footAngleR.toFixed(1)}) scale(${sx}, ${sx})">
      ${shape}
    </g>
  `;
}

