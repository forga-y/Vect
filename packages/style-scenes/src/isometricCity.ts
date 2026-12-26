import { SvgDefsRegistry, type VectorGenerator } from '@vectorkit/vector-core';

export interface IsometricCityOptions {
  palette?: string[];
  density?: string[];
}

const PALETTES: Record<
  string,
  { skyTop: string; skyBot: string; ground: string; top: string; left: string; right: string; accent: string; tree: string }
> = {
  morningSlate: {
    skyTop: '#dbeafe',
    skyBot: '#f8fafc',
    ground: '#e2e8f0',
    top: '#f8fafc',
    left: '#94a3b8',
    right: '#475569',
    accent: '#1d4ed8',
    tree: '#0f766e',
  },
  warmStudio: {
    skyTop: '#fde68a',
    skyBot: '#faf6ee',
    ground: '#e7e0d2',
    top: '#fffbeb',
    left: '#d6c7b2',
    right: '#78716c',
    accent: '#b45309',
    tree: '#3f6212',
  },
  nightHarbor: {
    skyTop: '#0f172a',
    skyBot: '#1e293b',
    ground: '#1e293b',
    top: '#475569',
    left: '#334155',
    right: '#0f172a',
    accent: '#38bdf8',
    tree: '#14b8a6',
  },
};

function drawIsoBox(
  cx: number,
  cy: number,
  w: number,
  d: number,
  h: number,
  top: string,
  left: string,
  right: string,
  winColor: string,
  showWindows: boolean
): string {
  const dx1 = w * 0.866;
  const dy1 = w * 0.5;
  const dx2 = d * 0.866;
  const dy2 = d * 0.5;

  const p0 = [cx, cy];
  const p1 = [cx - dx1, cy - dy1];
  const p2 = [cx - dx1 + dx2, cy - dy1 - dy2];
  const p3 = [cx + dx2, cy - dy2];

  const t0 = [p0[0], p0[1] - h];
  const t1 = [p1[0], p1[1] - h];
  const t2 = [p2[0], p2[1] - h];
  const t3 = [p3[0], p3[1] - h];

  const pts = (arr: number[][]) => arr.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

  let wins = '';
  if (showWindows && h >= 44) {
    const rows = Math.min(4, Math.floor((h - 14) / 16));
    for (let r = 0; r < rows; r++) {
      const yOff = 12 + r * 15;
      const wx1 = p0[0] - dx1 * 0.35;
      const wy1 = p0[1] - dy1 * 0.35 - yOff;
      const wx2 = p0[0] + dx2 * 0.42;
      const wy2 = p0[1] - dy2 * 0.42 - yOff;
      wins += `<rect x="${(wx1 - 3).toFixed(1)}" y="${(wy1 - 4).toFixed(1)}" width="5" height="7" fill="${winColor}" opacity="0.72" transform="skewY(30)"/>`;
      wins += `<circle cx="${wx2.toFixed(1)}" cy="${wy2.toFixed(1)}" r="2.2" fill="${winColor}" opacity="0.65"/>`;
    }
  }

  return `
    <polygon points="${pts([p0, p1, t1, t0])}" fill="${left}"/>
    <polygon points="${pts([p0, p3, t3, t0])}" fill="${right}"/>
    <polygon points="${pts([t0, t1, t2, t3])}" fill="${top}"/>
    ${wins}
  `;
}

export const isometricCityStyle: VectorGenerator<IsometricCityOptions> = {
  meta: {
    title: 'Isometric City',
    creator: 'VectorKit Horizon',
    license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
  },
  schema: {
    properties: {
      palette: {
        type: 'array',
        items: { type: 'string', enum: Object.keys(PALETTES) },
        default: ['morningSlate'],
        description: '场景时段色板',
      },
      density: {
        type: 'array',
        items: { type: 'string', enum: ['compact', 'district'] },
        default: ['district'],
        description: '街区建筑密度',
      },
    },
  },
  create: ({ prng, options, defs: externalDefs }) => {
    const defs = externalDefs ?? new SvgDefsRegistry('ic');
    const paletteKey = prng.pick(options.palette ?? Object.keys(PALETTES), 'morningSlate');
    const p = PALETTES[paletteKey] ?? PALETTES.morningSlate;
    const density = prng.pick(options.density ?? ['compact', 'district'], 'district');
    const gradId = defs.register('sky', (id) => `
      <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${p.skyTop}"/>
        <stop offset="100%" stop-color="${p.skyBot}"/>
      </linearGradient>
    `);

    const parts: string[] = [
      `<rect width="400" height="400" fill="url(#${gradId})"/>`,
      `<polygon points="200,342 364,248 200,154 36,248" fill="${p.ground}"/>`,
      `<polygon points="200,342 36,248 36,262 200,356" fill="${p.left}" opacity="0.55"/>`,
      `<polygon points="200,342 364,248 364,262 200,356" fill="${p.right}" opacity="0.65"/>`,
    ];

    const gridN = density === 'compact' ? 3 : 4;
    const step = density === 'compact' ? 42 : 34;
    const startX = 200;
    const startY = density === 'compact' ? 210 : 196;

    for (let i = 0; i < gridN; i++) {
      for (let j = 0; j < gridN; j++) {
        const cx = startX + (j - i) * step * 0.866;
        const cy = startY + (i + j) * step * 0.5 + 32;
        const isPark = prng.bool(24);
        if (isPark) {
          parts.push(`<ellipse cx="${cx.toFixed(1)}" cy="${(cy - 8).toFixed(1)}" rx="12" ry="7" fill="${p.tree}" opacity="0.35"/>`);
          parts.push(`<circle cx="${cx.toFixed(1)}" cy="${(cy - 20).toFixed(1)}" r="11" fill="${p.tree}"/>`);
          parts.push(`<circle cx="${(cx - 4).toFixed(1)}" cy="${(cy - 24).toFixed(1)}" r="5" fill="#ffffff" opacity="0.18"/>`);
        } else {
          const h = prng.integer(28, 128);
          const isAccent = prng.bool(28);
          const bw = prng.integer(24, 30);
          const bd = prng.integer(24, 30);
          parts.push(
            drawIsoBox(
              cx,
              cy,
              bw,
              bd,
              h,
              isAccent ? p.accent : p.top,
              p.left,
              p.right,
              paletteKey === 'nightHarbor' ? '#fef08a' : p.top,
              !isAccent || h > 60
            )
          );
        }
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
