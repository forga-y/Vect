import { defineStylePack, type StylePack, type VectorGenerator } from '@vectorkit/vector-core';
import { circuitTopologyStyle } from './circuitTopology';
import { orbitalDialStyle } from './orbitalDial';

export { circuitTopologyStyle, orbitalDialStyle };

export const DIAGRAM_STYLE_PACKS: StylePack[] = [
  defineStylePack({
    id: 'orbitalDial',
    creator: 'VectorKit Signal',
    packageName: '@vectorkit/style-diagrams',
    license: 'MIT',
    displayName: 'Orbital Dial',
    zhName: '精密刻度星盘',
    source: 'custom-svg',
    sourceLabel: '自研矢量',
    category: 'diagram',
    categoryLabel: '图表图形',
    capabilities: [],
    description: '由同心轨道、角度刻度与星轨连线构成的科技装饰表盘，适合仪表盘背景、技术方案封面与数据卡片。',
    artDirection: '精密刻度 · 轨道弧线 · 理性留白',
    recommendedSeeds: ['Orbit-12', 'Telemetry-A', 'Brass-Dial', 'Azimuth'],
    featuredBackground: 'f4f7fb',
    isCustomExtension: true,
    generator: orbitalDialStyle as unknown as VectorGenerator<Record<string, unknown>>,
  }),
  defineStylePack({
    id: 'circuitTopology',
    creator: 'VectorKit Signal',
    packageName: '@vectorkit/style-diagrams',
    license: 'MIT',
    displayName: 'Circuit Topology',
    zhName: '拓扑节点网络',
    source: 'custom-svg',
    sourceLabel: '自研矢量',
    category: 'diagram',
    categoryLabel: '图表图形',
    capabilities: [],
    description: '正交折线与方形枢纽构成的干净系统拓扑图形，零文字噪音，适用于架构配图与开发工具落地页。',
    artDirection: '正交路由 · 枢纽节点 · 蓝图克制',
    recommendedSeeds: ['Mesh-01', 'Bus-Route', 'Cluster-X', 'Signal-09'],
    featuredBackground: 'f5f7fa',
    isCustomExtension: true,
    generator: circuitTopologyStyle as unknown as VectorGenerator<Record<string, unknown>>,
  }),
];
