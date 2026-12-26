import { defineStylePack, type StylePack, type VectorGenerator } from '@vectorkit/vector-core';
import { geometricGlyphStyle } from './geometricGlyph';
import { softDuotoneStyle } from './softDuotone';

export { geometricGlyphStyle, softDuotoneStyle };

export const ICON_STYLE_PACKS: StylePack[] = [
  defineStylePack({
    id: 'geometricGlyph',
    creator: 'VectorKit Glyph Lab',
    packageName: '@vectorkit/style-icons',
    license: 'MIT',
    displayName: 'Geometric Glyph',
    zhName: '极简几何 · 网格符号',
    source: 'custom-svg',
    sourceLabel: '自研矢量',
    category: 'icon',
    categoryLabel: '图标符号',
    capabilities: ['patterns'],
    description: '严格对齐 25px 模数网格的线性几何符号包，适合品牌功能图标、文档插图与导航视觉。',
    artDirection: '等距线宽 · 圆角收笔 · 双色层次',
    recommendedSeeds: ['Compass-01', 'Optic-Lens', 'Time-Glass', 'Beacon-08'],
    featuredBackground: 'f4f6fa',
    isCustomExtension: true,
    generator: geometricGlyphStyle as unknown as VectorGenerator<Record<string, unknown>>,
  }),
  defineStylePack({
    id: 'softDuotone',
    creator: 'VectorKit Glyph Lab',
    packageName: '@vectorkit/style-icons',
    license: 'MIT',
    displayName: 'Soft Duotone',
    zhName: '柔和双色 · 面性图标',
    source: 'custom-svg',
    sourceLabel: '自研矢量',
    category: 'icon',
    categoryLabel: '图标符号',
    capabilities: [],
    description: '以错位色块叠层表现纵深的现代面性双色图标，清爽易读，适配桌面应用与产品空状态。',
    artDirection: '叠层偏移 · 高识别剪影 · 低饱和双色',
    recommendedSeeds: ['Archive-Box', 'Wave-Mix', 'Vault-04', 'Pulse-Kit'],
    featuredBackground: 'f5f7fb',
    isCustomExtension: true,
    generator: softDuotoneStyle as unknown as VectorGenerator<Record<string, unknown>>,
  }),
];
