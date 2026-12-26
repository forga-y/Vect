import {
  SvgDefsRegistry,
  type VectorGenerator,
} from '@vectorkit/vector-core';

export interface SoftDuotoneOptions {
  palette?: string[];
  symbol?: string[];
  offsetShift?: number;
}

const PALETTES: Record<string, { bg: string; primary: string; secondary: string; highlight: string }> = {
  cobaltSoft: { bg: '#f5f7fb', primary: '#1e3a8a', secondary: '#60a5fa', highlight: '#dbeafe' },
  sageClay: { bg: '#f4f6f2', primary: '#1f3a33', secondary: '#6b9c89', highlight: '#d9eae3' },
  plumMist: { bg: '#f7f5f9', primary: '#3b2459', secondary: '#9a7cc4', highlight: '#e7dff3' },
  ochreSlate: { bg: '#f8f5ef', primary: '#292524', secondary: '#d97706', highlight: '#fde68a' },
};

const SYMBOLS = ['folder', 'audio', 'layers', 'bookmark', 'shield', 'bolt'] as const;

function renderSymbol(symbol: string, p: { primary: string; secondary: string; highlight: string }, shift: number): string {
  switch (symbol) {
    case 'audio':
      return `
        <rect x="${92 + shift}" y="${150 + shift}" width="54" height="100" rx="27" fill="${p.highlight}"/>
        <rect x="${173 + shift}" y="${86 + shift}" width="54" height="228" rx="27" fill="${p.highlight}"/>
        <rect x="${254 + shift}" y="${126 + shift}" width="54" height="148" rx="27" fill="${p.highlight}"/>
        <rect x="92" y="150" width="54" height="100" rx="27" fill="${p.secondary}"/>
        <rect x="173" y="86" width="54" height="228" rx="27" fill="${p.primary}"/>
        <rect x="254" y="126" width="54" height="148" rx="27" fill="${p.secondary}"/>`;
    case 'layers':
      return `
        <polygon points="200,${236 + shift} 316,${184 + shift} 200,${132 + shift} 84,${184 + shift}" fill="${p.highlight}"/>
        <polygon points="200,308 316,254 200,202 84,254" fill="${p.secondary}" opacity="0.65"/>
        <polygon points="200,254 316,200 200,148 84,200" fill="${p.secondary}"/>
        <polygon points="200,198 316,144 200,92 84,144" fill="${p.primary}"/>`;
    case 'bookmark':
      return `
        <path d="M126 ${86 + shift} L274 ${86 + shift} Q292 ${86 + shift} 292 ${104 + shift} L292 ${322 + shift} L200 ${266 + shift} L108 ${322 + shift} L108 ${104 + shift} Q108 ${86 + shift} 126 ${86 + shift} Z" fill="${p.highlight}"/>
        <path d="M126 78 L274 78 Q292 78 292 96 L292 314 L200 258 L108 314 L108 96 Q108 78 126 78 Z" fill="${p.primary}"/>
        <circle cx="${200}" cy="158" r="28" fill="${p.secondary}"/>`;
    case 'shield':
      return `
        <path d="M200 ${68 + shift} L310 ${114 + shift} L310 ${202 + shift} C310 ${270 + shift} 262 ${316 + shift} 200 ${338 + shift} C138 ${316 + shift} 90 ${270 + shift} 90 ${202 + shift} L90 ${114 + shift} Z" fill="${p.highlight}"/>
        <path d="M200 66 L308 112 L308 198 C308 264 260 310 200 332 C140 310 92 264 92 198 L92 112 Z" fill="${p.primary}"/>
        <path d="M200 66 L308 112 L308 198 C308 264 260 310 200 332 Z" fill="${p.secondary}" opacity="0.55"/>
        <circle cx="200" cy="186" r="28" fill="${p.highlight}"/>`;
    case 'bolt':
      return `
        <polygon points="${226 + shift},${62 + shift} ${102 + shift},${220 + shift} ${194 + shift},${220 + shift} ${174 + shift},${338 + shift} ${298 + shift},${180 + shift} ${206 + shift},${180 + shift}" fill="${p.highlight}"/>
        <polygon points="226,62 102,220 194,220 174,338 298,180 206,180" fill="${p.primary}"/>
        <polygon points="226,62 194,220 298,180 206,180" fill="${p.secondary}"/>`;
    case 'folder':
    default:
      return `
        <rect x="${76 + shift}" y="${102 + shift}" width="248" height="206" rx="34" fill="${p.highlight}"/>
        <path d="M74 128 C74 108 90 92 110 92 L166 92 C178 92 188 98 196 108 L210 126 L290 126 C310 126 326 142 326 162 L326 276 C326 296 310 312 290 312 L110 312 C90 312 74 296 74 276 Z" fill="${p.secondary}"/>
        <rect x="74" y="156" width="252" height="156" rx="30" fill="${p.primary}"/>
        <rect x="116" y="218" width="118" height="18" rx="9" fill="${p.highlight}" opacity="0.9"/>
        <circle cx="268" cy="227" r="10" fill="${p.secondary}"/>`;
  }
}

export const softDuotoneStyle: VectorGenerator<SoftDuotoneOptions> = {
  meta: {
    title: 'Soft Duotone',
    creator: 'VectorKit Glyph Lab',
    license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
  },
  schema: {
    properties: {
      palette: {
        type: 'array',
        items: { type: 'string', enum: Object.keys(PALETTES) },
        default: ['cobaltSoft'],
        description: '双色系色板',
      },
      symbol: {
        type: 'array',
        items: { type: 'string', enum: [...SYMBOLS] },
        default: [...SYMBOLS],
        description: '图标形状',
      },
      offsetShift: {
        type: 'integer',
        minimum: 6,
        maximum: 24,
        default: 14,
        description: '投影偏移距离',
      },
    },
  },
  create: ({ prng, options, defs: externalDefs }) => {
    const defs = externalDefs ?? new SvgDefsRegistry('sd');
    const paletteKey = prng.pick(options.palette ?? Object.keys(PALETTES), 'cobaltSoft');
    const p = PALETTES[paletteKey] ?? PALETTES.cobaltSoft;
    const symbol = prng.pick(options.symbol ?? [...SYMBOLS], 'folder');
    const shift = typeof options.offsetShift === 'number' ? options.offsetShift : 14;

    return {
      body: `
        <rect width="400" height="400" fill="${p.bg}"/>
        ${renderSymbol(symbol, p, shift)}
      `,
      defs: externalDefs ? undefined : defs.toMarkup(),
      attributes: { viewBox: '0 0 400 400', fill: 'none' },
      extra: () => ({ palette: paletteKey, symbol, offsetShift: shift }),
    };
  },
};
