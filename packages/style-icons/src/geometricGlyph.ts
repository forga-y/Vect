import {
  SvgDefsRegistry,
  type VectorGenerator,
} from '@vectorkit/vector-core';

export interface GeometricGlyphOptions {
  palette?: string[];
  strokeWeight?: number;
  motif?: string[];
}

const PALETTES: Record<string, { bg: string; ink: string; accent: string; soft: string }> = {
  cobaltGrid: { bg: '#f4f6fa', ink: '#0f172a', accent: '#1d4ed8', soft: '#dbeafe' },
  inkWarm: { bg: '#f6f3ed', ink: '#18181b', accent: '#b45309', soft: '#fde68a' },
  pineStudio: { bg: '#f1f5f2', ink: '#111815', accent: '#0f766e', soft: '#ccfbf1' },
  monoDraft: { bg: '#f8fafc', ink: '#0f172a', accent: '#475569', soft: '#e2e8f0' },
};

const MOTIFS = ['compass', 'camera', 'hourglass', 'prism', 'lamp', 'waveOrb'] as const;

function drawMotif(
  motif: string,
  ink: string,
  accent: string,
  soft: string,
  sw: number
): string {
  switch (motif) {
    case 'camera':
      return `
        <rect x="64" y="112" width="272" height="196" rx="28" fill="${soft}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M138 112 L158 80 L242 80 L262 112 Z" fill="${soft}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <circle cx="200" cy="210" r="60" fill="#ffffff" stroke="${ink}" stroke-width="${sw}"/>
        <circle cx="200" cy="210" r="30" fill="${accent}"/>
        <circle cx="186" cy="196" r="7" fill="#ffffff" opacity="0.8"/>
        <circle cx="294" cy="148" r="10" fill="${ink}"/>`;
    case 'hourglass':
      return `
        <path d="M108 78 L292 78" stroke="${ink}" stroke-width="${sw * 1.15}" stroke-linecap="round"/>
        <path d="M108 322 L292 322" stroke="${ink}" stroke-width="${sw * 1.15}" stroke-linecap="round"/>
        <path d="M128 78 C128 164 200 184 200 200 C200 216 128 236 128 322 L272 322 C272 236 200 216 200 200 C200 184 272 164 272 78 Z" fill="#ffffff" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M150 132 L250 132 C240 162 214 176 200 188 C186 176 160 162 150 132 Z" fill="${accent}"/>
        <path d="M148 308 L252 308 L206 254 L194 254 Z" fill="${soft}"/>
        <line x1="200" y1="206" x2="200" y2="254" stroke="${accent}" stroke-width="${sw * 0.65}" stroke-linecap="round" stroke-dasharray="4 10"/>`;
    case 'prism':
      return `
        <polygon points="200,66 322,286 78,286" fill="${soft}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <polygon points="200,66 200,286 322,286" fill="${accent}" opacity="0.22"/>
        <line x1="200" y1="66" x2="200" y2="286" stroke="${ink}" stroke-width="${sw * 0.75}" stroke-dasharray="8 8"/>
        <line x1="68" y1="210" x2="152" y2="178" stroke="${ink}" stroke-width="${sw * 0.85}" stroke-linecap="round"/>
        <path d="M248 164 L334 140 M256 184 L338 178 M264 204 L332 218" stroke="${accent}" stroke-width="${sw * 0.75}" stroke-linecap="round"/>
        <circle cx="200" cy="66" r="9" fill="${accent}" stroke="${ink}" stroke-width="${sw * 0.6}"/>`;
    case 'lamp':
      return `
        <line x1="200" y1="54" x2="200" y2="108" stroke="${ink}" stroke-width="${sw * 0.85}" stroke-linecap="round"/>
        <path d="M98 228 C98 152 142 108 200 108 C258 108 302 152 302 228 Z" fill="${soft}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <line x1="78" y1="228" x2="322" y2="228" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/>
        <path d="M164 228 A36 36 0 0 0 236 228 Z" fill="${accent}"/>
        <path d="M148 278 L128 320 M200 284 L200 330 M252 278 L272 320" stroke="${accent}" stroke-width="${sw * 0.7}" stroke-linecap="round" opacity="0.85"/>`;
    case 'waveOrb':
      return `
        <circle cx="200" cy="200" r="126" fill="#ffffff" stroke="${ink}" stroke-width="${sw}"/>
        <path d="M84 218 Q142 162 200 218 T316 218 A126 126 0 0 1 84 218 Z" fill="${soft}"/>
        <path d="M82 216 Q142 160 200 216 T318 216" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/>
        <path d="M104 260 Q152 224 200 260 T296 260" fill="none" stroke="${accent}" stroke-width="${sw * 0.8}" stroke-linecap="round"/>
        <circle cx="250" cy="144" r="24" fill="${accent}"/>`;
    case 'compass':
    default:
      return `
        <circle cx="200" cy="200" r="126" fill="#ffffff" stroke="${ink}" stroke-width="${sw}"/>
        <circle cx="200" cy="200" r="98" fill="${soft}" opacity="0.55"/>
        <path d="M200 84 L200 104 M200 296 L200 316 M84 200 L104 200 M296 200 L316 200" stroke="${ink}" stroke-width="${sw * 0.75}" stroke-linecap="round"/>
        <polygon points="262,138 216,216 138,262 184,184" fill="${soft}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <polygon points="262,138 216,216 184,184" fill="${accent}"/>
        <circle cx="200" cy="200" r="10" fill="#ffffff" stroke="${ink}" stroke-width="${sw * 0.7}"/>`;
  }
}

export const geometricGlyphStyle: VectorGenerator<GeometricGlyphOptions> = {
  meta: {
    title: 'Geometric Glyph',
    creator: 'VectorKit Glyph Lab',
    license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
  },
  schema: {
    properties: {
      palette: {
        type: 'array',
        items: { type: 'string', enum: Object.keys(PALETTES) },
        default: ['cobaltGrid'],
        description: '图标色板',
      },
      motif: {
        type: 'array',
        items: { type: 'string', enum: [...MOTIFS] },
        default: [...MOTIFS],
        description: '符号主题',
      },
      strokeWeight: {
        type: 'integer',
        minimum: 6,
        maximum: 16,
        default: 10,
        description: '线宽粗细',
      },
    },
  },
  create: ({ prng, options, defs: externalDefs }) => {
    const defs = externalDefs ?? new SvgDefsRegistry('gg');
    const paletteKey = prng.pick(options.palette ?? Object.keys(PALETTES), 'cobaltGrid');
    const p = PALETTES[paletteKey] ?? PALETTES.cobaltGrid;
    const motif = prng.pick(options.motif ?? [...MOTIFS], 'compass');
    const sw = typeof options.strokeWeight === 'number' ? options.strokeWeight : 10;

    const patternId = defs.register('grid', (id) => `
      <pattern id="${id}" width="25" height="25" patternUnits="userSpaceOnUse">
        <path d="M 25 0 L 0 0 0 25" fill="none" stroke="${p.ink}" stroke-width="0.8" opacity="0.06"/>
      </pattern>
    `);

    const body = `
      <rect width="400" height="400" fill="${p.bg}"/>
      <rect width="400" height="400" fill="url(#${patternId})"/>
      <rect x="34" y="34" width="332" height="332" rx="48" fill="none" stroke="${p.ink}" stroke-width="1" opacity="0.08"/>
      ${drawMotif(motif, p.ink, p.accent, p.soft, sw)}
    `;
    return {
      body,
      defs: externalDefs ? undefined : defs.toMarkup(),
      attributes: { viewBox: '0 0 400 400', fill: 'none' },
      extra: () => ({ palette: paletteKey, motif, strokeWeight: sw }),
    };
  },
};
