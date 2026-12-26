import { SvgDefsRegistry, type VectorGenerator } from '@vectorkit/vector-core';

export interface ArcadeSpriteOptions {
  palette?: string[];
  gridSize?: number;
}

const PALETTES: Record<string, { bg: string; primary: string; secondary: string; eye: string }> = {
  cobaltBot: { bg: '#f1f5f9', primary: '#1d4ed8', secondary: '#38bdf8', eye: '#0f172a' },
  amberBug: { bg: '#faf6ee', primary: '#b45309', secondary: '#f59e0b', eye: '#1c1917' },
  forestSlime: { bg: '#f1f5f2', primary: '#0f766e', secondary: '#5eead4', eye: '#111815' },
  nightArcade: { bg: '#0f172a', primary: '#e11d48', secondary: '#fb7185', eye: '#fef08a' },
};

export const arcadeSpriteStyle: VectorGenerator<ArcadeSpriteOptions> = {
  meta: {
    title: 'Arcade Sprite',
    creator: 'VectorKit Bitcraft',
    license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
  },
  schema: {
    properties: {
      palette: {
        type: 'array',
        items: { type: 'string', enum: Object.keys(PALETTES) },
        default: ['cobaltBot'],
        description: '精灵配色',
      },
      gridSize: {
        type: 'integer',
        minimum: 8,
        maximum: 14,
        default: 12,
        description: '点阵像素阶数',
      },
    },
  },
  create: ({ prng, options, defs: externalDefs }) => {
    const defs = externalDefs ?? new SvgDefsRegistry('as');
    const paletteKey = prng.pick(options.palette ?? Object.keys(PALETTES), 'cobaltBot');
    const p = PALETTES[paletteKey] ?? PALETTES.cobaltBot;
    const n = typeof options.gridSize === 'number' ? options.gridSize : 12;
    const cell = 24;
    const board = n * cell;
    const ox = Math.floor((400 - board) / 2);
    const oy = Math.floor((400 - board) / 2);
    const half = Math.ceil(n / 2);

    const grid: (0 | 1 | 2 | 3)[][] = Array.from({ length: n }, () => Array(n).fill(0));

    for (let y = 1; y < n - 1; y++) {
      const weight = 1 - Math.abs(y - n / 2) / (n / 2);
      for (let x = 1; x < half; x++) {
        const edgeBias = (x / half) * 0.65 + weight * 0.35;
        if (prng.integer(0, 100) < 28 + edgeBias * 58) {
          const fill: 1 | 2 = prng.bool(34) ? 2 : 1;
          grid[y][x] = fill;
          grid[y][n - 1 - x] = fill;
        }
      }
    }

    // Crisp symmetric eyes
    const eyeY = Math.max(2, Math.floor(n * 0.36));
    const eyeX = Math.max(2, Math.floor(half * 0.58));
    grid[eyeY][eyeX] = 3;
    grid[eyeY][n - 1 - eyeX] = 3;
    if (grid[eyeY][eyeX - 1] === 0) grid[eyeY][eyeX - 1] = 1;
    if (grid[eyeY][n - eyeX] === 0) grid[eyeY][n - eyeX] = 1;

    const rects: string[] = [
      `<rect width="400" height="400" fill="${p.bg}"/>`,
      `<ellipse cx="200" cy="${oy + board - 6}" rx="${board * 0.34}" ry="14" fill="#0f172a" opacity="0.1"/>`,
    ];

    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const v = grid[y][x];
        if (v === 0) continue;
        const color = v === 1 ? p.primary : v === 2 ? p.secondary : p.eye;
        rects.push(
          `<rect x="${ox + x * cell}" y="${oy + y * cell}" width="${cell}" height="${cell}" fill="${color}"/>`
        );
      }
    }

    return {
      body: rects.join(''),
      defs: externalDefs ? undefined : defs.toMarkup(),
      attributes: { viewBox: '0 0 400 400', fill: 'none' },
      extra: () => ({ palette: paletteKey, gridSize: n }),
    };
  },
};
