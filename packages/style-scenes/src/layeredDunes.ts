import { SvgDefsRegistry, type VectorGenerator } from '@vectorkit/vector-core';

export interface LayeredDunesOptions {
  palette?: string[];
  ridges?: number;
}

const PALETTES: Record<string, { skyTop: string; skyBot: string; sun: string; hills: string[] }> = {
  dawnMist: {
    skyTop: '#dbeafe',
    skyBot: '#f8f5ee',
    sun: '#fde68a',
    hills: ['#cbd5e1', '#94a3b8', '#64748b', '#334155', '#1e293b'],
  },
  duneOchre: {
    skyTop: '#fef3c7',
    skyBot: '#fde68a',
    sun: '#fffbeb',
    hills: ['#d97706', '#b45309', '#92400e', '#78350f', '#451a03'],
  },
  jadeValley: {
    skyTop: '#e0f2fe',
    skyBot: '#f0fdf4',
    sun: '#ffffff',
    hills: ['#99f6e4', '#5eead4', '#14b8a6', '#0f766e', '#134e4a'],
  },
  twilightInk: {
    skyTop: '#1e1b4b',
    skyBot: '#4338ca',
    sun: '#e0e7ff',
    hills: ['#4f46e5', '#3730a3', '#312e81', '#1e1b4b', '#0f172a'],
  },
};

export const layeredDunesStyle: VectorGenerator<LayeredDunesOptions> = {
  meta: {
    title: 'Layered Dunes',
    creator: 'VectorKit Horizon',
    license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
  },
  schema: {
    properties: {
      palette: {
        type: 'array',
        items: { type: 'string', enum: Object.keys(PALETTES) },
        default: ['dawnMist'],
        description: '天色与山峦色板',
      },
      ridges: {
        type: 'integer',
        minimum: 3,
        maximum: 6,
        default: 5,
        description: '山脊层数',
      },
    },
  },
  create: ({ prng, options, defs: externalDefs }) => {
    const defs = externalDefs ?? new SvgDefsRegistry('ld');
    const paletteKey = prng.pick(options.palette ?? Object.keys(PALETTES), 'dawnMist');
    const p = PALETTES[paletteKey] ?? PALETTES.dawnMist;
    const ridgeCount = typeof options.ridges === 'number' ? options.ridges : 5;

    const skyId = defs.register('sky', (id) => `
      <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${p.skyTop}"/>
        <stop offset="100%" stop-color="${p.skyBot}"/>
      </linearGradient>
    `);

    const sunX = prng.integer(110, 290);
    const sunY = prng.integer(88, 152);
    const sunR = prng.integer(34, 52);

    const parts: string[] = [
      `<rect width="400" height="400" fill="url(#${skyId})"/>`,
      `<circle cx="${sunX}" cy="${sunY}" r="${sunR * 1.55}" fill="${p.sun}" opacity="0.22"/>`,
      `<circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="${p.sun}"/>`,
    ];

    for (let i = 0; i < ridgeCount; i++) {
      const baseY = 175 + (i * 195) / Math.max(ridgeCount - 1, 1);
      const peakX = prng.integer(70, 330);
      const amp = prng.integer(26, 62) * (1 - i * 0.08);
      const wavePhase = prng.integer(0, 628) / 100;
      const color = p.hills[Math.min(i, p.hills.length - 1)];
      let d = `M 0 400 L 0 ${baseY.toFixed(1)}`;
      for (let x = 0; x <= 400; x += 20) {
        const gauss = Math.exp(-Math.pow((x - peakX) / 140, 2)) * amp;
        const undulate = Math.sin(x * 0.015 + wavePhase) * (amp * 0.35);
        d += ` L ${x} ${(baseY - gauss + undulate).toFixed(1)}`;
      }
      d += ' L 400 400 Z';
      parts.push(`<path d="${d}" fill="${color}"/>`);
    }

    return {
      body: parts.join(''),
      defs: externalDefs ? undefined : defs.toMarkup(),
      attributes: { viewBox: '0 0 400 400', fill: 'none' },
      extra: () => ({ palette: paletteKey, ridges: ridgeCount }),
    };
  },
};
