import { SvgDefsRegistry, type VectorGenerator } from '@vectorkit/vector-core';

export interface BotanicalCrestOptions {
  palette?: string[];
  emblem?: string[];
}

const PALETTES: Record<string, { bg: string; shield: string; trim: string; leaf: string; core: string }> = {
  heritageGold: { bg: '#f5f2ea', shield: '#1e293b', trim: '#b45309', leaf: '#3f6212', core: '#fef3c7' },
  royalCobalt: { bg: '#f3f6fa', shield: '#1d4ed8', trim: '#0f172a', leaf: '#0f766e', core: '#eff6ff' },
  ivoryPress: { bg: '#f7f5f0', shield: '#3f3b35', trim: '#8c6d46', leaf: '#6b705c', core: '#faf8f3' },
  crimsonGuild: { bg: '#f8f2ef', shield: '#7f1d1d', trim: '#a16207', leaf: '#365314', core: '#fef2f2' },
};

const EMBLEMS = ['star', 'diamond', 'chevron', 'sunburst'] as const;

function drawLaurelSide(side: 1 | -1, color: string): string {
  const leaves: string[] = [];
  for (let i = 0; i < 8; i++) {
    const angle = -68 + i * 19;
    const rad = (angle * Math.PI) / 180;
    const rx = 200 + side * Math.cos(rad) * 124;
    const ry = 206 + Math.sin(rad) * 124;
    const rot = side * (angle + 58);
    leaves.push(
      `<ellipse cx="${rx.toFixed(1)}" cy="${ry.toFixed(1)}" rx="15" ry="7" fill="${color}" transform="rotate(${rot.toFixed(1)} ${rx.toFixed(1)} ${ry.toFixed(1)})"/>`
    );
  }
  const stem =
    side === 1
      ? `<path d="M 244 318 A 124 124 0 0 0 296 116" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round"/>`
      : `<path d="M 156 318 A 124 124 0 0 1 104 116" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round"/>`;
  return stem + leaves.join('');
}

function drawEmblem(emblem: string, color: string, trim: string): string {
  switch (emblem) {
    case 'diamond':
      return `<polygon points="200,136 248,196 200,256 152,196" fill="${color}"/><polygon points="200,158 228,196 200,234 172,196" fill="${trim}" opacity="0.65"/>`;
    case 'chevron':
      return `<path d="M150 182 L200 144 L250 182 L250 206 L200 168 L150 206 Z" fill="${color}"/><path d="M156 222 L200 188 L244 222 L244 242 L200 208 L156 242 Z" fill="${trim}"/>`;
    case 'sunburst': {
      const rays: string[] = [];
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const x1 = 200 + Math.cos(a) * 28;
        const y1 = 194 + Math.sin(a) * 28;
        const x2 = 200 + Math.cos(a) * 52;
        const y2 = 194 + Math.sin(a) * 52;
        rays.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="8" stroke-linecap="round"/>`);
      }
      return `${rays.join('')}<circle cx="200" cy="194" r="21" fill="${color}"/><circle cx="200" cy="194" r="9" fill="${trim}"/>`;
    }
    case 'star':
    default: {
      const pts: string[] = [];
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? 52 : 20;
        const a = (i * Math.PI) / 4 - Math.PI / 2;
        pts.push(`${(200 + Math.cos(a) * r).toFixed(1)},${(194 + Math.sin(a) * r).toFixed(1)}`);
      }
      return `<polygon points="${pts.join(' ')}" fill="${color}"/><circle cx="200" cy="194" r="10" fill="${trim}"/>`;
    }
  }
}

export const botanicalCrestStyle: VectorGenerator<BotanicalCrestOptions> = {
  meta: {
    title: 'Botanical Crest',
    creator: 'VectorKit Press',
    license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
  },
  schema: {
    properties: {
      palette: {
        type: 'array',
        items: { type: 'string', enum: Object.keys(PALETTES) },
        default: ['heritageGold'],
        description: '纹章色板',
      },
      emblem: {
        type: 'array',
        items: { type: 'string', enum: [...EMBLEMS] },
        default: [...EMBLEMS],
        description: '中心徽记',
      },
    },
  },
  create: ({ prng, options, defs: externalDefs }) => {
    const defs = externalDefs ?? new SvgDefsRegistry('bc');
    const paletteKey = prng.pick(options.palette ?? Object.keys(PALETTES), 'heritageGold');
    const p = PALETTES[paletteKey] ?? PALETTES.heritageGold;
    const emblem = prng.pick(options.emblem ?? [...EMBLEMS], 'star');

    return {
      body: `
        <rect width="400" height="400" fill="${p.bg}"/>
        <circle cx="200" cy="204" r="154" fill="none" stroke="${p.trim}" stroke-width="1.5" stroke-dasharray="4 6" opacity="0.5"/>
        ${drawLaurelSide(-1, p.leaf)}
        ${drawLaurelSide(1, p.leaf)}
        <path d="M126 106 L274 106 L274 202 C274 256 238 292 200 310 C162 292 126 256 126 202 Z" fill="${p.shield}" stroke="${p.trim}" stroke-width="8" stroke-linejoin="round"/>
        <path d="M140 120 L260 120 L260 198 C260 242 232 272 200 288 C168 272 140 242 140 198 Z" fill="none" stroke="${p.core}" stroke-width="2" opacity="0.45"/>
        ${drawEmblem(emblem, p.core, p.trim)}
        <path d="M146 318 L254 318 L244 338 L156 338 Z" fill="${p.trim}"/>
        <circle cx="200" cy="84" r="7" fill="${p.trim}"/>
      `,
      defs: externalDefs ? undefined : defs.toMarkup(),
      attributes: { viewBox: '0 0 400 400', fill: 'none' },
      extra: () => ({ palette: paletteKey, emblem }),
    };
  },
};
