import {
  SvgDefsRegistry,
  renderSceneGraph,
  type SceneNode,
  type VectorGenerator,
} from '@vectorkit/vector-core';

export interface TopoFieldOptions {
  terrainTheme?: string[];
  bandCount?: number;
  waveIntensity?: string[];
  grainOpacity?: number;
}

const TERRAIN_PALETTES: Record<string, { sky: string; bands: string[]; line: string }> = {
  alpineMist: {
    sky: '#e6edf4',
    bands: ['#cbd8e6', '#9eb5cf', '#6e8ead', '#486888', '#2c4663', '#1d3247'],
    line: '#f8fafc',
  },
  duskDesert: {
    sky: '#f8ece2',
    bands: ['#ebd0ba', '#d7a98c', '#c18264', '#9e5d43', '#734131', '#4c2c24'],
    line: '#fff7ed',
  },
  mossValley: {
    sky: '#ebf1ec',
    bands: ['#cedcd1', '#a5bfa9', '#779d7f', '#527c5c', '#355c40', '#23402b'],
    line: '#f0fdf4',
  },
  slateNocturne: {
    sky: '#1e293b',
    bands: ['#334155', '#3f4f66', '#4c5f7a', '#1e3a5f', '#172554', '#0f172a'],
    line: '#93c5fd',
  },
};

/**
 * 自研程序化矢量插画：等高线山脉地形
 * 展示 @vectorkit/vector-core 的平滑贝塞尔路径叠加、大气透视渐层色阶与纸感滤镜能力。
 */
export const topoFieldStyle: VectorGenerator<TopoFieldOptions> = {
  meta: {
    title: 'Topo Field',
    creator: 'VectorKit',
    license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
  },
  schema: {
    properties: {
      terrainTheme: {
        type: 'array',
        items: {
          type: 'string',
          enum: ['alpineMist', 'duskDesert', 'mossValley', 'slateNocturne'],
        },
        default: ['alpineMist'],
        description: '地貌色彩主题',
      },
      waveIntensity: {
        type: 'array',
        items: { type: 'string', enum: ['calm', 'rolling', 'dramatic'] },
        default: ['rolling'],
        description: '山脊起伏强度',
      },
      bandCount: {
        type: 'integer',
        minimum: 4,
        maximum: 7,
        default: 6,
        description: '远近地形层叠数量',
      },
      grainOpacity: {
        type: 'integer',
        minimum: 0,
        maximum: 22,
        default: 9,
        description: '纸张肌理噪点强度',
      },
    },
  },
  create: ({ prng, options, defs: externalDefs }) => {
    const defs = externalDefs ?? new SvgDefsRegistry('tp');
    const themeId = prng.pick(options.terrainTheme ?? ['alpineMist'], 'alpineMist');
    const theme = TERRAIN_PALETTES[themeId] ?? TERRAIN_PALETTES.alpineMist;
    const waveId = prng.pick(options.waveIntensity ?? ['rolling'], 'rolling');
    const layers = Math.max(4, Math.min(7, options.bandCount ?? 6));
    const grainPct = typeof options.grainOpacity === 'number' ? options.grainOpacity : 9;

    const size = 400;
    const ampScale = waveId === 'calm' ? 0.6 : waveId === 'dramatic' ? 1.45 : 1.0;

    const skyGradId = defs.registerLinearGradient({
      key: `tp-sky-${themeId}`,
      colors: [theme.sky, theme.bands[0]],
      angleDeg: 180,
    });
    const grainId =
      grainPct > 0
        ? defs.registerGrainFilter('tp-grain', 0.78, grainPct / 100)
        : undefined;

    const sunX = prng.integer(96, 304);
    const sunY = prng.integer(82, 138);
    const sunR = prng.integer(28, 44);
    const sunColor = themeId === 'slateNocturne' ? '#e0f2fe' : '#fffdf8';

    const layerChildren: SceneNode[] = [
      {
        id: 'sky',
        kind: 'fragment',
        markup: `<rect x="0" y="0" width="${size}" height="${size}" fill="url(#${skyGradId})"/><circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="${sunColor}" fill-opacity="0.9"/>`,
      },
    ];

    // 叠加多条确定性正弦谐波，生成自然山脊与等高线描边
    for (let i = 0; i < layers; i++) {
      const t = i / Math.max(1, layers - 1);
      const baseY = 148 + t * 185;
      const freq1 = 0.011 + prng.next() * 0.008;
      const freq2 = 0.023 + prng.next() * 0.012;
      const phase1 = prng.next() * Math.PI * 2;
      const phase2 = prng.next() * Math.PI * 2;
      const amp = (22 + (1 - t) * 20) * ampScale;

      const pts: Array<{ x: number; y: number }> = [];
      const steps = 16;
      for (let s = 0; s <= steps; s++) {
        const x = (s / steps) * size;
        const y =
          baseY +
          Math.sin(x * freq1 + phase1) * amp +
          Math.cos(x * freq2 + phase2) * (amp * 0.42);
        pts.push({ x, y });
      }

      let d = `M0 ${pts[0].y.toFixed(1)}`;
      for (let s = 1; s < pts.length; s++) {
        const prev = pts[s - 1];
        const curr = pts[s];
        const mx = ((prev.x + curr.x) / 2).toFixed(1);
        const my = ((prev.y + curr.y) / 2).toFixed(1);
        d += ` Q${prev.x.toFixed(1)} ${prev.y.toFixed(1)} ${mx} ${my}`;
      }
      const last = pts[pts.length - 1];
      const ridgePath = `${d} L${size} ${last.y.toFixed(1)}`;
      const fillPath = `${ridgePath} L${size} ${size} L0 ${size} Z`;

      const color = theme.bands[Math.min(i, theme.bands.length - 1)];
      layerChildren.push({
        id: `band-${i}`,
        kind: 'fragment',
        markup: `<path d="${fillPath}" fill="${color}"/><path d="${ridgePath}" fill="none" stroke="${theme.line}" stroke-opacity="${(0.18 + t * 0.22).toFixed(2)}" stroke-width="1.2"/>`,
      });
    }

    const body = renderSceneGraph([
      {
        id: 'topo-scene',
        kind: 'group',
        filterId: grainId,
        children: layerChildren,
      },
    ]);

    return {
      attributes: {
        viewBox: `0 0 ${size} ${size}`,
        fill: 'none',
      },
      body,
      defs: externalDefs ? undefined : defs.toMarkup(),
      extra: () => ({
        terrainTheme: themeId,
        waveIntensity: waveId,
        bandCount: String(layers),
        grainOpacity: String(grainPct),
      }),
    };
  },
};
