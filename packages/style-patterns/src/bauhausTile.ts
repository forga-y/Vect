import { SvgDefsRegistry, type VectorGenerator } from '@vectorkit/vector-core';

export interface BauhausTileOptions {
  palette?: string[];
  density?: string[];
}

const PALETTES: Record<string, { bg: string; colors: string[] }> = {
  mineral: { bg: '#f5f2ea', colors: ['#1d4ed8', '#0f172a', '#d97706', '#64748b', '#e7e5e4'] },
  terracotta: { bg: '#f7f1e8', colors: ['#9a3412', '#1f2937', '#ca8a04', '#4d7c0f', '#e5dec9'] },
  nordic: { bg: '#f2f5f7', colors: ['#0369a1', '#0f766e', '#334155', '#94a3b8', '#dbeafe'] },
  obsidian: { bg: '#111827', colors: ['#f8fafc', '#38bdf8', '#f59e0b', '#334155', '#1e293b'] },
};

export const bauhausTileStyle: VectorGenerator<BauhausTileOptions> = {
  meta: {
    title: 'Bauhaus Tile',
    creator: 'VectorKit Loom',
    license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
  },
  schema: {
    properties: {
      palette: {
        type: 'array',
        items: { type: 'string', enum: Object.keys(PALETTES) },
        default: ['mineral'],
        description: '底纹色板',
      },
      density: {
        type: 'array',
        items: { type: 'string', enum: ['4x4', '5x5', '6x6'] },
        default: ['4x4'],
        description: '平铺网格密度',
      },
    },
  },
  create: ({ prng, options, defs: externalDefs }) => {
    const defs = externalDefs ?? new SvgDefsRegistry('bt');
    const paletteKey = prng.pick(options.palette ?? Object.keys(PALETTES), 'mineral');
    const p = PALETTES[paletteKey] ?? PALETTES.mineral;
    const density = prng.pick(options.density ?? ['4x4', '5x5', '6x6'], '4x4');
    const count = density === '6x6' ? 6 : density === '5x5' ? 5 : 4;
    const size = 400;
    const cell = size / count;

    const pieces: string[] = [`<rect width="${size}" height="${size}" fill="${p.bg}"/>`];

    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        const x = col * cell;
        const y = row * cell;
        const c1 = prng.pick(p.colors, p.colors[0]);
        const c2 = prng.pick(p.colors.filter((c) => c !== c1), p.colors[1]);
        const kind = prng.integer(0, 5);
        const clipId = defs.register(
          `tc${row}_${col}`,
          (id) => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${cell}" height="${cell}"/></clipPath>`
        );

        let shape = '';
        if (kind === 0) {
          // Quarter arc tile
          shape = `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${c1}" opacity="0.22"/><circle cx="${x}" cy="${y}" r="${cell}" fill="${c1}"/><circle cx="${x}" cy="${y}" r="${cell * 0.48}" fill="${c2}"/>`;
        } else if (kind === 1) {
          // Diagonal split
          shape = `<polygon points="${x},${y} ${x + cell},${y} ${x},${y + cell}" fill="${c1}"/><polygon points="${x + cell},${y} ${x + cell},${y + cell} ${x},${y + cell}" fill="${c2}" opacity="0.88"/>`;
        } else if (kind === 2) {
          // Centered dot inside band
          shape = `<rect x="${x}" y="${y}" width="${cell}" height="${cell / 2}" fill="${c1}"/><circle cx="${x + cell / 2}" cy="${y + cell / 2}" r="${cell * 0.34}" fill="${c2}"/>`;
        } else if (kind === 3) {
          // Opposite quarter circles
          shape = `<circle cx="${x}" cy="${y}" r="${cell * 0.65}" fill="${c1}"/><circle cx="${x + cell}" cy="${y + cell}" r="${cell * 0.65}" fill="${c2}"/>`;
        } else if (kind === 4) {
          // Arch window
          shape = `<path d="M ${x} ${y + cell} L ${x} ${y + cell * 0.5} A ${cell * 0.5} ${cell * 0.5} 0 0 1 ${x + cell} ${y + cell * 0.5} L ${x + cell} ${y + cell} Z" fill="${c1}"/><circle cx="${x + cell * 0.5}" cy="${y + cell * 0.55}" r="${cell * 0.16}" fill="${p.bg}"/>`;
        } else {
          // Four micro dots
          const r = cell * 0.14;
          shape = `<circle cx="${x + cell * 0.28}" cy="${y + cell * 0.28}" r="${r}" fill="${c1}"/><circle cx="${x + cell * 0.72}" cy="${y + cell * 0.28}" r="${r}" fill="${c2}"/><circle cx="${x + cell * 0.28}" cy="${y + cell * 0.72}" r="${r}" fill="${c2}"/><circle cx="${x + cell * 0.72}" cy="${y + cell * 0.72}" r="${r}" fill="${c1}"/>`;
        }
        pieces.push(`<g clip-path="url(#${clipId})">${shape}</g>`);
      }
    }

    return {
      body: pieces.join(''),
      defs: externalDefs ? undefined : defs.toMarkup(),
      attributes: { viewBox: '0 0 400 400', fill: 'none' },
      extra: () => ({ palette: paletteKey, density }),
    };
  },
};
