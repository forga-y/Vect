import { defineStylePack, type StylePack, type VectorGenerator } from '@vectorkit/vector-core';
import { isometricCityStyle } from './isometricCity';
import { layeredDunesStyle } from './layeredDunes';

export { isometricCityStyle, layeredDunesStyle };

export const SCENE_STYLE_PACKS: StylePack[] = [
  defineStylePack({
    id: 'isometricCity',
    creator: 'VectorKit Horizon',
    packageName: '@vectorkit/style-scenes',
    license: 'MIT',
    displayName: 'Isometric City',
    zhName: '等距微缩街景',
    source: 'custom-svg',
    sourceLabel: '自研矢量',
    category: 'scene',
    categoryLabel: '场景背景',
    capabilities: ['scene-graph'],
    description: '基于 30° 等轴测投影生成的微缩建筑街区与公园绿地，适合官网插图与产品空状态。',
    artDirection: '等轴测透视 · 三面受光 · 秩序街区',
    recommendedSeeds: ['Harbor-03', 'Block-Nine', 'Campus-18', 'Dockyard'],
    featuredBackground: 'dbeafe',
    isCustomExtension: true,
    generator: isometricCityStyle as unknown as VectorGenerator<Record<string, unknown>>,
  }),
  defineStylePack({
    id: 'layeredDunes',
    creator: 'VectorKit Horizon',
    packageName: '@vectorkit/style-scenes',
    license: 'MIT',
    displayName: 'Layered Dunes',
    zhName: '层叠晨暮地景',
    source: 'custom-svg',
    sourceLabel: '自研矢量',
    category: 'scene',
    categoryLabel: '场景背景',
    capabilities: [],
    description: '层次柔和的日出、沙丘、青峦与暮色剪影背景，一键适配首页横幅、壁纸与卡片封面。',
    artDirection: '大气透视 · 高斯山脊 · 柔和天光',
    recommendedSeeds: ['Morning-Ridge', 'Gobi-Noon', 'Jade-Mist', 'Dusk-Line'],
    featuredBackground: 'dbeafe',
    isCustomExtension: true,
    generator: layeredDunesStyle as unknown as VectorGenerator<Record<string, unknown>>,
  }),
];
