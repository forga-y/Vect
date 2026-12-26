import { SvgDefsRegistry, type VectorGenerator } from '@vectorkit/vector-core';

export interface OrbitalDialOptions {
  palette?: string[];
  rings?: number;
}

const PALETTES: Record<string, { bg: string; ink: string; accent: string; soft: string }> = {
  blueprint: { bg: '#f4f7fb', ink: '#0f172a', accent: '#1d4ed8', soft: '#bfdbfe' },
  darkRadar: { bg: '#0f172a', ink: '#e2e8f0', accent: '#38bdf8', soft: '#1e3a5f' },
  brassGauge: { bg: '#f6f2ea', ink: '#292524', accent: '#b45309', soft: '#e7dcc8' },
};

export const orbitalDialStyle: VectorGenerator<OrbitalDialOptions> = {
  meta: {
    title: 'Orbital Dial',
    creator: 'VectorKit Signal',
    license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
  },
  schema: {
    properties: {
      palette: {
        type: 'array',
        items: { type: 'string', enum: Object.keys(PALETTES) },
        default: ['blueprint'],
        description: '仪表色板',
      },
      rings: {
        type: 'integer',
        minimum: 3,
        maximum: 5,
        default: 4,
        description: '同心轨道数',
      },
    },
  },
  create: ({ prng, options, defs: externalDefs }) => {
    const defs = externalDefs ?? new SvgDefsRegistry('od');
    const paletteKey = prng.pick(options.palette ?? Object.keys(PALETTES), 'blueprint');
    const p = PALETTES[paletteKey] ?? PALETTES.blueprint;
    const ringCount = typeof options.rings === 'number' ? options.rings : 4;

    const parts: string[] = [
      `<rect width="400" height="400" fill="${p.bg}"/>`,
      `<line x1="200" y1="36" x2="200" y2="364" stroke="${p.ink}" stroke-width="1" opacity="0.14"/>`,
      `<line x1="36" y1="200" x2="364" y2="200" stroke="${p.ink}" stroke-width="1" opacity="0.14"/>`,
    ];

    // Radial tick marks
    for (let i = 0; i < 48; i++) {
      const a = (i * Math.PI * 2) / 48;
      const major = i % 4 === 0;
      const r1 = major ? 138 : 146;
      const r2 = 156;
      parts.push(
        `<line x1="${(200 + Math.cos(a) * r1).toFixed(1)}" y1="${(200 + Math.sin(a) * r1).toFixed(1)}" x2="${(200 + Math.cos(a) * r2).toFixed(1)}" y2="${(200 + Math.sin(a) * r2).toFixed(1)}" stroke="${major ? p.ink : p.ink}" stroke-width="${major ? 2.2 : 1}" opacity="${major ? 0.65 : 0.28}"/>`
      );
    }

    const nodes: Array<[number, number]> = [];
    for (let i = 0; i < ringCount; i++) {
      const r = 42 + ((i + 1) * 98) / ringCount;
      parts.push(
        `<circle cx="200" cy="200" r="${r.toFixed(1)}" fill="none" stroke="${i % 2 === 0 ? p.ink : p.accent}" stroke-width="${i === ringCount - 1 ? 2 : 1.2}" opacity="${i % 2 === 0 ? 0.35 : 0.6}" ${i === 1 ? 'stroke-dasharray="6 6"' : ''}/>`
      );
      const a = (prng.integer(0, 359) * Math.PI) / 180;
      const nx = 200 + Math.cos(a) * r;
      const ny = 200 + Math.sin(a) * r;
      nodes.push([nx, ny]);
    }

    // Arc highlight
    const arcStart = prng.integer(0, 270);
    const arcEnd = arcStart + prng.integer(60, 120);
    const ar = 114;
    const x1 = 200 + Math.cos((arcStart * Math.PI) / 180) * ar;
    const y1 = 200 + Math.sin((arcStart * Math.PI) / 180) * ar;
    const x2 = 200 + Math.cos((arcEnd * Math.PI) / 180) * ar;
    const y2 = 200 + Math.sin((arcEnd * Math.PI) / 180) * ar;
    parts.push(`<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${ar} ${ar} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${p.accent}" stroke-width="6" stroke-linecap="round"/>`);

    // Constellation links
    for (let i = 0; i < nodes.length - 1; i++) {
      parts.push(`<line x1="${nodes[i][0].toFixed(1)}" y1="${nodes[i][1].toFixed(1)}" x2="${nodes[i + 1][0].toFixed(1)}" y2="${nodes[i + 1][1].toFixed(1)}" stroke="${p.accent}" stroke-width="1.5" opacity="0.55"/>`);
    }
    for (const [nx, ny] of nodes) {
      parts.push(`<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="10" fill="${p.soft}" opacity="0.8"/>`);
      parts.push(`<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="5" fill="${p.accent}"/>`);
    }
    parts.push(`<circle cx="200" cy="200" r="14" fill="${p.ink}"/>`);
    parts.push(`<circle cx="200" cy="200" r="5" fill="${p.bg}"/>`);

    return {
      body: parts.join(''),
      defs: externalDefs ? undefined : defs.toMarkup(),
      attributes: { viewBox: '0 0 400 400', fill: 'none' },
      extra: () => ({ palette: paletteKey, rings: ringCount }),
    };
  },
};
