import { SvgDefsRegistry, type VectorGenerator } from '@vectorkit/vector-core';

export interface RisographWaveOptions {
  palette?: string[];
  layers?: number;
}

const PALETTES: Record<string, { bg: string; inks: string[] }> = {
  cobaltRose: { bg: '#f7f3eb', inks: ['#1d4ed8', '#e11d48', '#f59e0b'] },
  forestPrint: { bg: '#f4f3ec', inks: ['#0f766e', '#1e3a8a', '#ca8a04'] },
  inkDuplex: { bg: '#f6f5f2', inks: ['#18181b', '#2563eb', '#64748b'] },
  apricotInk: { bg: '#faf4ed', inks: ['#c2410c', '#3730a3', '#0d9488'] },
};

export const risographWaveStyle: VectorGenerator<RisographWaveOptions> = {
  meta: {
    title: 'Risograph Wave',
    creator: 'VectorKit Loom',
    license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
  },
  schema: {
    properties: {
      palette: {
        type: 'array',
        items: { type: 'string', enum: Object.keys(PALETTES) },
        default: ['cobaltRose'],
        description: '孔版油墨组合',
      },
      layers: {
        type: 'integer',
        minimum: 4,
        maximum: 9,
        default: 6,
        description: '叠印波层数量',
      },
    },
  },
  create: ({ prng, options, defs: externalDefs }) => {
    const defs = externalDefs ?? new SvgDefsRegistry('rw');
    const paletteKey = prng.pick(options.palette ?? Object.keys(PALETTES), 'cobaltRose');
    const p = PALETTES[paletteKey] ?? PALETTES.cobaltRose;
    const layerCount = typeof options.layers === 'number' ? options.layers : 6;

    const dotId = defs.register('dots', (id) => `
      <pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.2" fill="#111827" opacity="0.16"/>
        <circle cx="6" cy="6" r="1.0" fill="#111827" opacity="0.1"/>
      </pattern>
    `);

    const parts: string[] = [`<rect width="400" height="400" fill="${p.bg}"/>`];

    // Large halftone sun circle behind waves
    const sunX = prng.integer(120, 280);
    const sunY = prng.integer(85, 165);
    const sunColor = p.inks[2] ?? p.inks[0];
    parts.push(`<circle cx="${sunX}" cy="${sunY}" r="76" fill="${sunColor}" opacity="0.72" style="mix-blend-mode:multiply"/>`);
    parts.push(`<circle cx="${sunX + 18}" cy="${sunY + 12}" r="76" fill="url(#${dotId})"/>`);

    for (let i = 0; i < layerCount; i++) {
      const baseY = 90 + (i * 290) / layerCount;
      const amp = prng.integer(18, 42);
      const phase = prng.integer(0, 628) / 100;
      const ink = p.inks[i % p.inks.length];
      let d = `M -10 420 L -10 ${baseY.toFixed(1)}`;
      for (let x = 0; x <= 410; x += 20) {
        const y =
          baseY +
          Math.sin(x * 0.017 + phase) * amp +
          Math.cos(x * 0.032 - phase * 0.6) * (amp * 0.36);
        d += ` L ${x} ${y.toFixed(1)}`;
      }
      d += ' L 410 420 Z';
      const opacity = (0.34 + (i / layerCount) * 0.42).toFixed(2);
      parts.push(`<path d="${d}" fill="${ink}" fill-opacity="${opacity}" style="mix-blend-mode:multiply"/>`);
    }

    parts.push(`<rect width="400" height="400" fill="url(#${dotId})" opacity="0.45"/>`);
    return {
      body: parts.join(''),
      defs: externalDefs ? undefined : defs.toMarkup(),
      attributes: { viewBox: '0 0 400 400', fill: 'none' },
      extra: () => ({ palette: paletteKey, layers: layerCount }),
    };
  },
};
