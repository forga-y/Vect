import {
  SvgDefsRegistry,
  renderSceneGraph,
  type SceneNode,
  type VectorGenerator,
} from '@vectorkit/vector-core';

export interface BotanicalStillOptions {
  colorMood?: string[];
  stemCount?: number;
  grainOpacity?: number;
}

const MOODS: Record<
  string,
  { wall: string; arch: string; table: string; vessel: string; leaves: string[]; accent: string }
> = {
  terracottaMorning: {
    wall: '#f5efe6',
    arch: '#e7dac9',
    table: '#d6c3ae',
    vessel: '#b45d3f',
    leaves: ['#3b6043', '#527b56', '#74986d'],
    accent: '#d97706',
  },
  sageStudio: {
    wall: '#eef1ee',
    arch: '#d8e0d8',
    table: '#c3cdc4',
    vessel: '#334155',
    leaves: ['#2e5244', '#4d7362', '#7d9e8e'],
    accent: '#c2410c',
  },
  cobaltNoon: {
    wall: '#eff3f8',
    arch: '#d6e2f0',
    table: '#b9cce3',
    vessel: '#1d4ed8',
    leaves: ['#1e3a5f', '#2563eb', '#4d7c0f'],
    accent: '#eab308',
  },
};

/**
 * 自研程序化矢量插画：植物静物编辑画
 * 演示 @vectorkit/vector-core 对编辑插画构图（拱形光窗、曲线花器、程序化叶序与纸面微粒）的支持。
 */
export const botanicalStillStyle: VectorGenerator<BotanicalStillOptions> = {
  meta: {
    title: 'Botanical Still',
    creator: 'VectorKit',
    license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
  },
  schema: {
    properties: {
      colorMood: {
        type: 'array',
        items: {
          type: 'string',
          enum: ['terracottaMorning', 'sageStudio', 'cobaltNoon'],
        },
        default: ['terracottaMorning'],
        description: '光影色彩氛围',
      },
      stemCount: {
        type: 'integer',
        minimum: 2,
        maximum: 5,
        default: 3,
        description: '花枝数量',
      },
      grainOpacity: {
        type: 'integer',
        minimum: 0,
        maximum: 22,
        default: 10,
        description: '印刷颗粒质感',
      },
    },
  },
  create: ({ prng, options, defs: externalDefs }) => {
    const defs = externalDefs ?? new SvgDefsRegistry('bt');
    const moodId = prng.pick(options.colorMood ?? ['terracottaMorning'], 'terracottaMorning');
    const mood = MOODS[moodId] ?? MOODS.terracottaMorning;
    const stems = Math.max(2, Math.min(5, options.stemCount ?? 3));
    const grainPct = typeof options.grainOpacity === 'number' ? options.grainOpacity : 10;
    const size = 400;

    const archGradId = defs.registerLinearGradient({
      key: `bt-arch-${moodId}`,
      colors: [mood.arch, mood.wall],
      angleDeg: 180,
    });
    const vesselGradId = defs.registerLinearGradient({
      key: `bt-vessel-${moodId}`,
      colors: [mood.vessel, '#1e293b'],
      angleDeg: 135,
    });
    const grainId =
      grainPct > 0
        ? defs.registerGrainFilter('bt-grain', 0.8, grainPct / 100)
        : undefined;

    const branchNodes: string[] = [];
    for (let i = 0; i < stems; i++) {
      const spread = stems === 1 ? 0 : (i / (stems - 1) - 0.5) * 1.4;
      const tipX = 200 + spread * prng.integer(76, 118);
      const tipY = prng.integer(76, 138);
      const ctrlX = 200 + spread * 30;
      const ctrlY = prng.integer(155, 200);
      const stemColor = mood.leaves[0];
      branchNodes.push(
        `<path d="M200 248 Q${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}" fill="none" stroke="${stemColor}" stroke-width="3.2" stroke-linecap="round"/>`
      );

      const leafPairs = prng.integer(3, 4);
      for (let l = 1; l <= leafPairs; l++) {
        const t = l / (leafPairs + 0.5);
        const mt = 1 - t;
        const bx = mt * mt * 200 + 2 * mt * t * ctrlX + t * t * tipX;
        const by = mt * mt * 248 + 2 * mt * t * ctrlY + t * t * tipY;
        const side = l % 2 === 0 ? 1 : -1;
        const angle = side * prng.integer(28, 56) + spread * 18;
        const leafLen = prng.integer(24, 38) * (1 - t * 0.25);
        const leafW = leafLen * 0.42;
        const leafColor = prng.pick(mood.leaves, mood.leaves[1]);
        branchNodes.push(
          `<g transform="translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${angle.toFixed(1)})"><path d="M0 0 C${(-leafW).toFixed(1)} ${(-leafLen * 0.35).toFixed(1)}, ${(-leafW * 0.7).toFixed(1)} ${(-leafLen * 0.85).toFixed(1)}, 0 ${(-leafLen).toFixed(1)} C${(leafW * 0.7).toFixed(1)} ${(-leafLen * 0.85).toFixed(1)}, ${leafW.toFixed(1)} ${(-leafLen * 0.35).toFixed(1)}, 0 0 Z" fill="${leafColor}" fill-opacity="0.92"/></g>`
        );
      }

      if (prng.bool(65)) {
        branchNodes.push(
          `<circle cx="${tipX.toFixed(1)}" cy="${tipY.toFixed(1)}" r="${prng.integer(7, 11)}" fill="${mood.accent}"/>`
        );
      }
    }

    const vesselVariant = prng.pick(['amphora', 'cylinder', 'bulb'], 'amphora');
    const vesselPath =
      vesselVariant === 'cylinder'
        ? 'M162 246 L238 246 L234 342 Q200 350 166 342 Z'
        : vesselVariant === 'bulb'
        ? 'M172 242 L228 242 C248 272, 260 308, 232 342 Q200 352 168 342 C140 308, 152 272, 172 242 Z'
        : 'M176 238 L224 238 L216 264 C244 278, 248 316, 228 342 Q200 350 172 342 C152 316, 156 278, 184 264 Z';

    const nodes: SceneNode[] = [
      {
        id: 'botanical-scene',
        kind: 'group',
        filterId: grainId,
        children: [
          {
            id: 'backdrop',
            kind: 'fragment',
            markup: `<rect x="0" y="0" width="${size}" height="${size}" fill="${mood.wall}"/>
              <path d="M84 328 L84 146 A116 116 0 0 1 316 146 L316 328 Z" fill="url(#${archGradId})"/>
              <rect x="0" y="322" width="${size}" height="78" fill="${mood.table}"/>
              <ellipse cx="222" cy="346" rx="56" ry="9" fill="#0f172a" fill-opacity="0.1"/>`,
          },
          {
            id: 'foliage',
            kind: 'fragment',
            markup: branchNodes.join(''),
          },
          {
            id: 'vessel',
            kind: 'fragment',
            markup: `<path d="${vesselPath}" fill="url(#${vesselGradId})"/>
              <ellipse cx="200" cy="${vesselVariant === 'cylinder' ? '246' : vesselVariant === 'bulb' ? '242' : '238'}" rx="${vesselVariant === 'cylinder' ? '38' : vesselVariant === 'bulb' ? '28' : '24'}" ry="5" fill="#ffffff" fill-opacity="0.22"/>`,
          },
        ],
      },
    ];

    const body = renderSceneGraph(nodes);
    return {
      attributes: {
        viewBox: `0 0 ${size} ${size}`,
        fill: 'none',
      },
      body,
      defs: externalDefs ? undefined : defs.toMarkup(),
      extra: () => ({
        colorMood: moodId,
        stemCount: String(stems),
        vesselVariant,
        grainOpacity: String(grainPct),
      }),
    };
  },
};
