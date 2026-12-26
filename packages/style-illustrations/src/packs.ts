import { defineStylePack, type StylePack, type VectorGenerator } from '@vectorkit/vector-core';
import { bauhausPosterStyle } from './bauhausPoster';
import { botanicalStillStyle } from './botanicalStill';
import { coutureCroquisStyle } from './coutureCroquis';
import { notionColorStyle } from './notionColor';
import { topoFieldStyle } from './topoField';

const INSTALL_CMD = '# 工作区独立包：packages/style-illustrations（仅依赖 @vectorkit/vector-core）';

/**
 * VectorKit Atelier 发布的 5 套标准 StylePack 清单
 * 风格包自包含作者、协议、依赖能力与渲染函数，任何宿主可直接加载无需编写额外适配器。
 */
export const ILLUSTRATION_STYLE_PACKS: StylePack[] = [
  defineStylePack({
    id: 'coutureCroquis',
    creator: 'VectorKit Atelier',
    packageName: '@vectorkit/style-illustrations',
    license: 'MIT',
    displayName: 'Couture Croquis',
    zhName: '高定水墨 · 时装效果图',
    source: 'custom-svg',
    sourceLabel: '自研矢量',
    category: 'editorial',
    categoryLabel: '时装插画',
    capabilities: ['scene-graph', 'rig', 'manifest', 'patterns', 'filters'],
    description:
      '基于素体协议 rigs/croquis-10h.json（Outline-Under-Fill 无缝白模）、约束清单 manifests/assets.json 与 4 套整套精裁 posed-svg 蓝图构建的高定水墨时装插画包，零画布文字。',
    artDirection: '数据驱动素体协议 · 整套定姿精裁蓝图 · 宣纸水墨肌理',
    recommendedSeeds: ['Runway-2026', 'Silk-Pavilion', 'Ink-Couture', 'Nocturne-04'],
    featuredBackground: 'f4ece0',
    isCustomExtension: true,
    generator: coutureCroquisStyle as unknown as VectorGenerator<Record<string, unknown>>,
    codeExport: {
      varName: 'coutureCroquisStyle',
      importPath: '@vectorkit/style-illustrations',
      installCommand: INSTALL_CMD,
    },
  }),
  defineStylePack({
    id: 'bauhausPoster',
    creator: 'VectorKit Atelier',
    packageName: '@vectorkit/style-illustrations',
    license: 'MIT',
    displayName: 'Bauhaus Poster',
    zhName: '包豪斯海报 · 几何构成',
    source: 'custom-svg',
    sourceLabel: '自研矢量',
    category: 'geometric',
    categoryLabel: '程序化插画',
    capabilities: ['scene-graph', 'filters'],
    description:
      '基于 @vectorkit/vector-core Scene Graph 与 SVG 颗粒噪点滤镜构建的几何构成海报生成器，支持网格密度、色板主题与印刷肌理调节。',
    artDirection: '几何网格切片 · 线性渐变光影 · 印刷纸感颗粒',
    recommendedSeeds: ['Bauhaus-1919', 'Kandinsky', 'Dessau-Grid', 'Studio-Noon'],
    featuredBackground: 'f4f0e6',
    isCustomExtension: true,
    generator: bauhausPosterStyle as unknown as VectorGenerator<Record<string, unknown>>,
    codeExport: {
      varName: 'bauhausPosterStyle',
      importPath: '@vectorkit/style-illustrations',
      installCommand: INSTALL_CMD,
    },
  }),
  defineStylePack({
    id: 'topoField',
    creator: 'VectorKit Atelier',
    packageName: '@vectorkit/style-illustrations',
    license: 'MIT',
    displayName: 'Topo Field',
    zhName: '等高线地形 · 渐层山脉',
    source: 'custom-svg',
    sourceLabel: '自研矢量',
    category: 'geometric',
    categoryLabel: '程序化插画',
    capabilities: ['scene-graph'],
    description:
      '通过确定性正弦谐波叠加生成连绵平滑的山脊曲线与大气透视色阶，演示非人物场景下的连续贝塞尔程序化绘图能力。',
    artDirection: '大气透视色带 · 谐波山脊 · 极简等高描边',
    recommendedSeeds: ['Alpine-Mist', 'Kyoto-Ridge', 'Dusk-Basin', 'North-Fjord'],
    featuredBackground: 'e6edf4',
    isCustomExtension: true,
    generator: topoFieldStyle as unknown as VectorGenerator<Record<string, unknown>>,
    codeExport: {
      varName: 'topoFieldStyle',
      importPath: '@vectorkit/style-illustrations',
      installCommand: INSTALL_CMD,
    },
  }),
  defineStylePack({
    id: 'botanicalStill',
    creator: 'VectorKit Atelier',
    packageName: '@vectorkit/style-illustrations',
    license: 'MIT',
    displayName: 'Botanical Still',
    zhName: '植物静物 · 编辑插画',
    source: 'custom-svg',
    sourceLabel: '自研矢量',
    category: 'editorial',
    categoryLabel: '程序化插画',
    capabilities: ['scene-graph', 'filters'],
    description:
      '结合拱形光窗渐变、参数化花器轮廓与贝塞尔叶序排布生成的商业编辑静物插画，适合杂志配图与封面卡片。',
    artDirection: '暖光拱窗 · 曲线陶瓶 · 印刷微粒肌理',
    recommendedSeeds: ['Morning-Clay', 'Sage-Window', 'Solstice-Stem', 'Ceramic-04'],
    featuredBackground: 'f5efe6',
    isCustomExtension: true,
    generator: botanicalStillStyle as unknown as VectorGenerator<Record<string, unknown>>,
    codeExport: {
      varName: 'botanicalStillStyle',
      importPath: '@vectorkit/style-illustrations',
      installCommand: INSTALL_CMD,
    },
  }),
  defineStylePack({
    id: 'notionColor',
    creator: 'VectorKit Atelier',
    packageName: '@vectorkit/style-illustrations',
    license: 'MIT',
    displayName: 'Notion Color',
    zhName: '彩绘墨稿 · 多彩人像',
    source: 'custom-svg',
    sourceLabel: '自研矢量',
    category: 'editorial',
    categoryLabel: '手绘人像',
    capabilities: ['scene-graph'],
    description:
      '基于通用矢量渲染协议扩展的多彩手绘人像体系，保留标志性的黑白墨线与白皙纸感，同时开放服饰、发色、肤色、墨镜与配饰等 6 组独立色彩通道。',
    artDirection: '手绘墨线 + 莫兰迪彩衣 · 可调 6 维色板',
    recommendedSeeds: ['Backend-Engineer', 'Product-Lead', 'Design-Ops', 'Solstice'],
    featuredBackground: '849173',
    pairedStyleId: 'notionists',
    isCustomExtension: true,
    generator: notionColorStyle as unknown as VectorGenerator<Record<string, unknown>>,
    codeExport: {
      varName: 'notionColorStyle',
      importPath: '@vectorkit/style-illustrations',
      installCommand: INSTALL_CMD,
    },
  }),
];
