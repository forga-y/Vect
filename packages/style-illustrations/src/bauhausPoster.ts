import {
  SvgDefsRegistry,
  renderSceneGraph,
  sanitizeHexColor,
  type SceneNode,
  type VectorGenerator,
} from '@vectorkit/vector-core';

export interface BauhausPosterOptions {
  paletteTheme?: string[];
  gridDensity?: string[];
  grainOpacity?: number;
  composition?: string[];
}

const PALETTES: Record<string, { bg: string; ink: string; colors: string[] }> = {
  primaryClassic: {
    bg: '#f4f0e6',
    ink: '#18181b',
    colors: ['#1d4ed8', '#dc2626', '#eab308', '#111827', '#cbd5e1'],
  },
  coastalPrint: {
    bg: '#f3f6f8',
    ink: '#0f172a',
    colors: ['#0369a1', '#0d9488', '#f59e0b', '#1e3a5f', '#cbd5e1'],
  },
  warmGallery: {
    bg: '#f6f1ea',
    ink: '#292524',
    colors: ['#b45309', '#9a3412', '#3f6212', '#44403c', '#d6d3d1'],
  },
  monoConstruct: {
    bg: '#f8fafc',
    ink: '#0f172a',
    colors: ['#0f172a', '#334155', '#64748b', '#94a3b8', '#2563eb'],
  },
};

/**
 * 自研程序化矢量插画：包豪斯几何海报
 * 演示 @vectorkit/vector-core 的完整非角色绘制能力：
 * - Scene Graph 场景节点树组合
 * - SvgDefsRegistry 线性渐变 + feTurbulence 纸张颗粒噪点滤镜
 * - 确定性 SeededPrng 控制网格切片、拱门、四分之一圆与比例节奏
 */
export const bauhausPosterStyle: VectorGenerator<BauhausPosterOptions> = {
  meta: {
    title: 'Bauhaus Poster',
    creator: 'VectorKit',
    license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
  },
  schema: {
    properties: {
      paletteTheme: {
        type: 'array',
        items: {
          type: 'string',
          enum: ['primaryClassic', 'coastalPrint', 'warmGallery', 'monoConstruct'],
        },
        default: ['primaryClassic'],
        description: '印刷色板主题',
      },
      gridDensity: {
        type: 'array',
        items: { type: 'string', enum: ['3x3', '4x4'] },
        default: ['3x3'],
        description: '几何构成网格密度',
      },
      composition: {
        type: 'array',
        items: { type: 'string', enum: ['balanced', 'layered', 'minimal'] },
        default: ['balanced'],
        description: '构图复杂度节奏',
      },
      grainOpacity: {
        type: 'integer',
        minimum: 0,
        maximum: 24,
        default: 10,
        description: '纸张颗粒质感强度',
      },
    },
  },
  create: ({ prng, options, defs: externalDefs }) => {
    const defs = externalDefs ?? new SvgDefsRegistry('bh');
    const themeId = prng.pick(
      options.paletteTheme ?? ['primaryClassic'],
      'primaryClassic'
    );
    const theme = PALETTES[themeId] ?? PALETTES.primaryClassic;
    const density = prng.pick(options.gridDensity ?? ['3x3'], '3x3');
    const composition = prng.pick(options.composition ?? ['balanced'], 'balanced');
    const grainPct = typeof options.grainOpacity === 'number' ? options.grainOpacity : 10;

    const cols = density === '4x4' ? 4 : 3;
    const size = 400;
    const pad = 28;
    const inner = size - pad * 2;
    const cell = inner / cols;

    // 预注册渐变资源，赋予平涂几何海报柔和的纸面印刷光影
    const gradIds = theme.colors.slice(0, 3).map((hex, i) =>
      defs.registerLinearGradient({
        key: `bh-grad-${themeId}-${i}`,
        colors: [hex, theme.colors[(i + 1) % theme.colors.length]],
        angleDeg: 45 + i * 60,
      })
    );

    const grainFilterId =
      grainPct > 0
        ? defs.registerGrainFilter('bh-paper-grain', 0.85, grainPct / 100)
        : undefined;

    const pickFill = (allowGrad = true): string => {
      if (allowGrad && prng.bool(24)) {
        return `url(#${prng.pick(gradIds, gradIds[0])})`;
      }
      return sanitizeHexColor(prng.pick(theme.colors, theme.colors[0]), theme.ink);
    };

    const nodes: SceneNode[] = [
      {
        id: 'canvas-frame',
        kind: 'fragment',
        markup: `<rect x="0" y="0" width="${size}" height="${size}" fill="${theme.bg}"/>`,
      },
    ];

    const gridChildren: SceneNode[] = [];

    for (let r = 0; r < cols; r++) {
      for (let c = 0; c < cols; c++) {
        const x = pad + c * cell;
        const y = pad + r * cell;
        const cx = x + cell / 2;
        const cy = y + cell / 2;

        if (composition === 'minimal' && prng.bool(32)) {
          continue;
        }

        const shapeKind = prng.integer(0, composition === 'layered' ? 6 : 5);
        const f1 = pickFill(true);
        const f2 = pickFill(false);

        switch (shapeKind) {
          case 0: {
            // 满格色块 + 内切圆
            gridChildren.push({
              id: `c-${r}-${c}`,
              kind: 'fragment',
              markup: `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cell.toFixed(1)}" height="${cell.toFixed(1)}" fill="${f1}"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(cell * 0.34).toFixed(1)}" fill="${f2}"/>`,
            });
            break;
          }
          case 1: {
            // 四分之一扇形角（可旋转 4 个方向）
            const rot = prng.pick([0, 90, 180, 270], 0);
            gridChildren.push({
              id: `c-${r}-${c}`,
              kind: 'fragment',
              markup: `<g transform="rotate(${rot} ${cx.toFixed(1)} ${cy.toFixed(1)})"><path d="M${x.toFixed(1)} ${y.toFixed(1)} L${(x + cell).toFixed(1)} ${y.toFixed(1)} A${cell.toFixed(1)} ${cell.toFixed(1)} 0 0 1 ${x.toFixed(1)} ${(y + cell).toFixed(1)} Z" fill="${f1}"/></g>`,
            });
            break;
          }
          case 2: {
            // 包豪斯拱门
            const rot = prng.pick([0, 90, 180, 270], 0);
            const rr = cell / 2;
            gridChildren.push({
              id: `c-${r}-${c}`,
              kind: 'fragment',
              markup: `<g transform="rotate(${rot} ${cx.toFixed(1)} ${cy.toFixed(1)})"><path d="M${x.toFixed(1)} ${(y + cell).toFixed(1)} L${x.toFixed(1)} ${(y + rr).toFixed(1)} A${rr.toFixed(1)} ${rr.toFixed(1)} 0 0 1 ${(x + cell).toFixed(1)} ${(y + rr).toFixed(1)} L${(x + cell).toFixed(1)} ${(y + cell).toFixed(1)} Z" fill="${f1}"/><circle cx="${cx.toFixed(1)}" cy="${(y + rr).toFixed(1)}" r="${(rr * 0.36).toFixed(1)}" fill="${theme.bg}"/></g>`,
            });
            break;
          }
          case 3: {
            // 斜切双三角对分
            const flip = prng.bool(50);
            const pA = flip
              ? `M${x.toFixed(1)} ${y.toFixed(1)} L${(x + cell).toFixed(1)} ${y.toFixed(1)} L${x.toFixed(1)} ${(y + cell).toFixed(1)} Z`
              : `M${x.toFixed(1)} ${y.toFixed(1)} L${(x + cell).toFixed(1)} ${y.toFixed(1)} L${(x + cell).toFixed(1)} ${(y + cell).toFixed(1)} Z`;
            const pB = flip
              ? `M${(x + cell).toFixed(1)} ${y.toFixed(1)} L${(x + cell).toFixed(1)} ${(y + cell).toFixed(1)} L${x.toFixed(1)} ${(y + cell).toFixed(1)} Z`
              : `M${x.toFixed(1)} ${y.toFixed(1)} L${(x + cell).toFixed(1)} ${(y + cell).toFixed(1)} L${x.toFixed(1)} ${(y + cell).toFixed(1)} Z`;
            gridChildren.push({
              id: `c-${r}-${c}`,
              kind: 'fragment',
              markup: `<path d="${pA}" fill="${f1}"/><path d="${pB}" fill="${f2}"/>`,
            });
            break;
          }
          case 4: {
            // 平行条纹块
            const bars = 4;
            const bw = cell / (bars * 2);
            const horiz = prng.bool(50);
            const rects = Array.from({ length: bars }, (_, idx) => {
              const offset = idx * bw * 2 + bw * 0.5;
              return horiz
                ? `<rect x="${x.toFixed(1)}" y="${(y + offset).toFixed(1)}" width="${cell.toFixed(1)}" height="${bw.toFixed(1)}" fill="${f1}"/>`
                : `<rect x="${(x + offset).toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${cell.toFixed(1)}" fill="${f1}"/>`;
            }).join('');
            gridChildren.push({
              id: `c-${r}-${c}`,
              kind: 'fragment',
              markup: rects,
            });
            break;
          }
          case 5: {
            // 同心半环
            gridChildren.push({
              id: `c-${r}-${c}`,
              kind: 'fragment',
              markup: `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(cell * 0.44).toFixed(1)}" fill="${f1}"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(cell * 0.24).toFixed(1)}" fill="${theme.bg}"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(cell * 0.11).toFixed(1)}" fill="${f2}"/>`,
            });
            break;
          }
          default: {
            // 叠层交叉细线 + 锚点圆
            gridChildren.push({
              id: `c-${r}-${c}`,
              kind: 'fragment',
              markup: `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cell.toFixed(1)}" height="${cell.toFixed(1)}" fill="${f1}" fill-opacity="0.2"/><line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + cell).toFixed(1)}" y2="${(y + cell).toFixed(1)}" stroke="${theme.ink}" stroke-width="2.5"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(cell * 0.2).toFixed(1)}" fill="${f2}"/>`,
            });
          }
        }
      }
    }

    // 柔和海报排版标注线
    gridChildren.push({
      id: 'poster-border',
      kind: 'fragment',
      markup: `<rect x="${pad}" y="${pad}" width="${inner}" height="${inner}" fill="none" stroke="${theme.ink}" stroke-width="1.5" stroke-opacity="0.2"/>`,
    });

    nodes.push({
      id: 'poster-scene',
      kind: 'group',
      filterId: grainFilterId,
      children: gridChildren,
    });

    const body = renderSceneGraph(nodes);
    return {
      attributes: {
        viewBox: `0 0 ${size} ${size}`,
        fill: 'none',
      },
      body,
      defs: externalDefs ? undefined : defs.toMarkup(),
      extra: () => ({
        paletteTheme: themeId,
        gridDensity: density,
        composition,
        grainOpacity: String(grainPct),
      }),
    };
  },
};
