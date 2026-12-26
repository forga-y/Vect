import { SvgDefsRegistry, type VectorGenerator } from '@vectorkit/vector-core';

export interface VermilionSealOptions {
  mode?: string[];
  inkColor?: string[];
  symmetry?: string[];
}

const INKS: Record<string, { bg: string; ink: string }> = {
  cinnabar: { bg: '#f6f0e6', ink: '#b91c1c' },
  imperialBlue: { bg: '#f3f5f8', ink: '#1e3a8a' },
  pineInk: { bg: '#f4f3ec', ink: '#1f2937' },
  mineralGreen: { bg: '#f2f5f1', ink: '#14532d' },
};

export const vermilionSealStyle: VectorGenerator<VermilionSealOptions> = {
  meta: {
    title: 'Vermilion Seal',
    creator: 'VectorKit Press',
    license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
  },
  schema: {
    properties: {
      mode: {
        type: 'array',
        items: { type: 'string', enum: ['relief', 'intaglio'] },
        default: ['relief', 'intaglio'],
        description: '朱文（阳刻）/ 白文（阴刻）',
      },
      inkColor: {
        type: 'array',
        items: { type: 'string', enum: Object.keys(INKS) },
        default: ['cinnabar'],
        description: '印泥色系',
      },
      symmetry: {
        type: 'array',
        items: { type: 'string', enum: ['quad', 'mirror'] },
        default: ['mirror', 'quad'],
        description: '篆刻对称结构',
      },
    },
  },
  create: ({ prng, options, defs: externalDefs }) => {
    const defs = externalDefs ?? new SvgDefsRegistry('vs');
    const mode = prng.pick(options.mode ?? ['relief', 'intaglio'], 'intaglio');
    const inkKey = prng.pick(options.inkColor ?? Object.keys(INKS), 'cinnabar');
    const sym = prng.pick(options.symmetry ?? ['mirror', 'quad'], 'mirror');
    const p = INKS[inkKey] ?? INKS.cinnabar;

    const filterId = defs.register('wear', (id) => `
      <filter id="${id}" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.14" numOctaves="2" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
    `);

    const isIntaglio = mode === 'intaglio';
    const stroke = isIntaglio ? p.bg : p.ink;
    const frame = isIntaglio
      ? `<rect x="78" y="78" width="244" height="244" rx="22" fill="${p.ink}"/>`
      : `<rect x="78" y="78" width="244" height="244" rx="22" fill="none" stroke="${p.ink}" stroke-width="18"/>`;

    // Build stylized seal-script geometric strokes on a 5x5 subgrid
    const cells = 5;
    const start = 114;
    const span = 172;
    const step = span / (cells - 1);
    const glyphs: string[] = [];

    const drawSeg = (x1: number, y1: number, x2: number, y2: number) => {
      glyphs.push(
        `<line x1="${(start + x1 * step).toFixed(1)}" y1="${(start + y1 * step).toFixed(1)}" x2="${(start + x2 * step).toFixed(1)}" y2="${(start + y2 * step).toFixed(1)}" stroke="${stroke}" stroke-width="15" stroke-linecap="square"/>`
      );
    };

    const maxX = 2;
    const maxY = sym === 'quad' ? 2 : 4;
    for (let y = 0; y <= maxY; y++) {
      for (let x = 0; x <= maxX; x++) {
        if (x < maxX && prng.bool(62)) {
          drawSeg(x, y, x + 1, y);
          drawSeg(4 - x, y, 4 - (x + 1), y);
          if (sym === 'quad' && y !== 2) {
            drawSeg(x, 4 - y, x + 1, 4 - y);
            drawSeg(4 - x, 4 - y, 4 - (x + 1), 4 - y);
          }
        }
        if (y < maxY && prng.bool(58)) {
          drawSeg(x, y, x, y + 1);
          if (x !== 2) drawSeg(4 - x, y, 4 - x, y + 1);
          if (sym === 'quad') {
            drawSeg(x, 4 - y, x, 4 - (y + 1));
            if (x !== 2) drawSeg(4 - x, 4 - y, 4 - x, 4 - (y + 1));
          }
        }
      }
    }
    // Anchor center spine for seal poise
    drawSeg(2, 0, 2, 4);

    return {
      body: `
        <rect width="400" height="400" fill="${p.bg}"/>
        <g filter="url(#${filterId})">
          ${frame}
          ${glyphs.join('')}
        </g>
      `,
      defs: externalDefs ? undefined : defs.toMarkup(),
      attributes: { viewBox: '0 0 400 400', fill: 'none' },
      extra: () => ({ mode, inkColor: inkKey, symmetry: sym }),
    };
  },
};
