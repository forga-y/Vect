import { SvgDefsRegistry, type VectorGenerator } from '@vectorkit/vector-core';

export interface IsoVoxelBlockOptions {
  palette?: string[];
  density?: string[];
}

const PALETTES: Record<string, { bg: string; top: string; left: string; right: string; water: string; accent: string }> = {
  terraPixel: { bg: '#f3f6f4', top: '#86efac', left: '#4ade80', right: '#15803d', water: '#38bdf8', accent: '#f59e0b' },
  iceVoxel: { bg: '#f1f5f9', top: '#f8fafc', left: '#bae6fd', right: '#0284c7', water: '#1d4ed8', accent: '#334155' },
  sandVoxel: { bg: '#faf6ee', top: '#fde68a', left: '#d97706', right: '#92400e', water: '#0d9488', accent: '#44403c' },
};

function voxelCube(
  cx: number,
  cy: number,
  r: number,
  h: number,
  top: string,
  left: string,
  right: string
): string {
  const dx = r * 0.866;
  const dy = r * 0.5;
  return `
    <polygon points="${cx},${cy} ${cx - dx},${cy - dy} ${cx - dx},${cy - dy - h} ${cx},${cy - h}" fill="${left}"/>
    <polygon points="${cx},${cy} ${cx + dx},${cy - dy} ${cx + dx},${cy - dy - h} ${cx},${cy - h}" fill="${right}"/>
    <polygon points="${cx},${cy - h} ${cx - dx},${cy - dy - h} ${cx},${cy - dy * 2 - h} ${cx + dx},${cy - dy - h}" fill="${top}"/>
  `;
}

export const isoVoxelBlockStyle: VectorGenerator<IsoVoxelBlockOptions> = {
  meta: {
    title: 'Iso Voxel',
    creator: 'VectorKit Bitcraft',
    license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
  },
  schema: {
    properties: {
      palette: {
        type: 'array',
        items: { type: 'string', enum: Object.keys(PALETTES) },
        default: ['terraPixel'],
        description: '体素地貌色板',
      },
      density: {
        type: 'array',
        items: { type: 'string', enum: ['3x3', '4x4'] },
        default: ['4x4'],
        description: '浮岛阶数',
      },
    },
  },
  create: ({ prng, options, defs: externalDefs }) => {
    const defs = externalDefs ?? new SvgDefsRegistry('iv');
    const paletteKey = prng.pick(options.palette ?? Object.keys(PALETTES), 'terraPixel');
    const p = PALETTES[paletteKey] ?? PALETTES.terraPixel;
    const density = prng.pick(options.density ?? ['3x3', '4x4'], '4x4');
    const n = density === '3x3' ? 3 : 4;
    const r = n === 3 ? 42 : 34;
    const baseY = n === 3 ? 194 : 186;

    const parts: string[] = [`<rect width="400" height="400" fill="${p.bg}"/>`];

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const cx = 200 + (j - i) * r * 0.866;
        const cy = baseY + (i + j) * r * 0.5 + 62;
        const isWater = prng.bool(20);
        const h = isWater ? 14 : prng.integer(22, 74);
        const isAccent = !isWater && prng.bool(18);
        parts.push(
          voxelCube(
            cx,
            cy,
            r,
            h,
            isWater ? p.water : isAccent ? p.accent : p.top,
            isWater ? p.water : p.left,
            isWater ? p.right : p.right
          )
        );
      }
    }

    return {
      body: parts.join(''),
      defs: externalDefs ? undefined : defs.toMarkup(),
      attributes: { viewBox: '0 0 400 400', fill: 'none' },
      extra: () => ({ palette: paletteKey, density }),
    };
  },
};
