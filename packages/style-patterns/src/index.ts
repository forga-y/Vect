import { defineStylePack, type StylePack, type VectorGenerator } from '@vectorkit/vector-core';
import { bauhausTileStyle } from './bauhausTile';
import { risographWaveStyle } from './risographWave';

export { bauhausTileStyle, risographWaveStyle };

export const PATTERN_STYLE_PACKS: StylePack[] = [
  defineStylePack({
    id: 'bauhausTile',
    creator: 'VectorKit Loom',
    packageName: '@vectorkit/style-patterns',
    license: 'MIT',
    displayName: 'Bauhaus Tile',
    zhName: '包豪斯无缝纹样',
    source: 'custom-svg',
    sourceLabel: '自研矢量',
    category: 'pattern',
    categoryLabel: '底纹纹样',
    capabilities: ['patterns'],
    description: '由四分圆、斜切面与拱形单元拼合的程序化织物平铺底纹，适用于包装纸、封面背景与织物纹理。',
    artDirection: '几何模数 · 无缝节奏 · 克制撞色',
    recommendedSeeds: ['Textile-04', 'Grid-Loom', 'Ceramic-12', 'Studio-Mat'],
    featuredBackground: 'f5f2ea',
    isCustomExtension: true,
    generator: bauhausTileStyle as unknown as VectorGenerator<Record<string, unknown>>,
  }),
  defineStylePack({
    id: 'risographWave',
    creator: 'VectorKit Loom',
    packageName: '@vectorkit/style-patterns',
    license: 'MIT',
    displayName: 'Risograph Wave',
    zhName: '孔版印刷波纹',
    source: 'custom-svg',
    sourceLabel: '自研矢量',
    category: 'pattern',
    categoryLabel: '底纹纹样',
    capabilities: ['patterns', 'filters'],
    description: '模拟日本 Risograph 丝网套色叠印的半调波浪与网点颗粒，具备柔和印刷质感。',
    artDirection: '正片叠底 · 半调网点 · 印刷错位感',
    recommendedSeeds: ['Kyoto-Press', 'Ink-Roll', 'Zine-09', 'Overprint-A'],
    featuredBackground: 'f7f3eb',
    isCustomExtension: true,
    generator: risographWaveStyle as unknown as VectorGenerator<Record<string, unknown>>,
  }),
];
