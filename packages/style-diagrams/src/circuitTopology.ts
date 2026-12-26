import { SvgDefsRegistry, type VectorGenerator } from '@vectorkit/vector-core';

export interface CircuitTopologyOptions {
  palette?: string[];
  density?: string[];
}

const PALETTES: Record<string, { bg: string; wire: string; accent: string; node: string }> = {
  cleanSlate: { bg: '#f5f7fa', wire: '#334155', accent: '#1d4ed8', node: '#0f172a' },
  emeraldPcb: { bg: '#f1f5f2', wire: '#0f766e', accent: '#0d9488', node: '#111815' },
  obsidianBus: { bg: '#0f172a', wire: '#475569', accent: '#38bdf8', node: '#f8fafc' },
};

export const circuitTopologyStyle: VectorGenerator<CircuitTopologyOptions> = {
  meta: {
    title: 'Circuit Topology',
    creator: 'VectorKit Signal',
    license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
  },
  schema: {
    properties: {
      palette: {
        type: 'array',
        items: { type: 'string', enum: Object.keys(PALETTES) },
        default: ['cleanSlate'],
        description: '拓扑配色',
      },
      density: {
        type: 'array',
        items: { type: 'string', enum: ['sparse', 'dense'] },
        default: ['dense'],
        description: '节点连接密度',
      },
    },
  },
  create: ({ prng, options, defs: externalDefs }) => {
    const defs = externalDefs ?? new SvgDefsRegistry('ct');
    const paletteKey = prng.pick(options.palette ?? Object.keys(PALETTES), 'cleanSlate');
    const p = PALETTES[paletteKey] ?? PALETTES.cleanSlate;
    const density = prng.pick(options.density ?? ['sparse', 'dense'], 'dense');
    const gridN = density === 'sparse' ? 4 : 5;
    const pad = 64;
    const step = (400 - pad * 2) / (gridN - 1);

    const pts: Array<[number, number]> = [];
    for (let y = 0; y < gridN; y++) {
      for (let x = 0; x < gridN; x++) {
        pts.push([pad + x * step, pad + y * step]);
      }
    }

    const parts: string[] = [`<rect width="400" height="400" fill="${p.bg}"/>`];

    // Subtle grid backdrop dots
    for (const [gx, gy] of pts) {
      parts.push(`<circle cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="2" fill="${p.wire}" opacity="0.22"/>`);
    }

    // Orthogonal & chamfered traces
    const traceCount = density === 'sparse' ? 7 : 12;
    const activeSet = new Set<number>();
    for (let i = 0; i < traceCount; i++) {
      const aIdx = prng.integer(0, pts.length - 1);
      const bIdx = prng.integer(0, pts.length - 1);
      if (aIdx === bIdx) continue;
      const [x1, y1] = pts[aIdx];
      const [x2, y2] = pts[bIdx];
      const midX = x1 + (x2 - x1) * 0.5;
      const isAccent = i % 3 === 0;
      parts.push(
        `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${midX.toFixed(1)} ${y1.toFixed(1)} L ${midX.toFixed(1)} ${y2.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${isAccent ? p.accent : p.wire}" stroke-width="${isAccent ? 3.5 : 2.2}" stroke-linejoin="round" stroke-linecap="round" opacity="${isAccent ? 0.92 : 0.45}"/>`
      );
      activeSet.add(aIdx);
      activeSet.add(bIdx);
    }

    // Nodes
    const activeIndices = Array.from(activeSet);
    activeIndices.forEach((idx, i) => {
      const [nx, ny] = pts[idx];
      const hub = i % 4 === 0;
      if (hub) {
        parts.push(`<rect x="${(nx - 14).toFixed(1)}" y="${(ny - 14).toFixed(1)}" width="28" height="28" rx="7" fill="${p.bg}" stroke="${p.accent}" stroke-width="3"/>`);
        parts.push(`<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="5" fill="${p.accent}"/>`);
      } else {
        parts.push(`<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="7" fill="${p.bg}" stroke="${p.node}" stroke-width="2.6"/>`);
      }
    });

    return {
      body: parts.join(''),
      defs: externalDefs ? undefined : defs.toMarkup(),
      attributes: { viewBox: '0 0 400 400', fill: 'none' },
      extra: () => ({ palette: paletteKey, density }),
    };
  },
};
