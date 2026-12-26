import { defineStylePack, type StylePack, type VectorGenerator } from '@vectorkit/vector-core';
import { botanicalCrestStyle } from './botanicalCrest';
import { vermilionSealStyle } from './vermilionSeal';

export { botanicalCrestStyle, vermilionSealStyle };

export const BADGE_STYLE_PACKS: StylePack[] = [
  defineStylePack({
    id: 'vermilionSeal',
    creator: 'VectorKit Press',
    packageName: '@vectorkit/style-badges',
    license: 'MIT',
    displayName: 'Vermilion Seal',
    zhName: '篆刻朱印章',
    source: 'custom-svg',
    sourceLabel: '自研矢量',
    category: 'badge',
    categoryLabel: '徽章印章',
    capabilities: ['filters'],
    description: '对称几何篆意线条配合朱文/白文切换与轻微印泥边缘磨损滤镜，零冗余文字，适合落款与品牌印记。',
    artDirection: '金石对称 · 朱白阴阳 · 印泥微蚀',
    recommendedSeeds: ['Atelier-Seal', 'Ink-Mark', 'Press-07', 'Colophon'],
    featuredBackground: 'f6f0e6',
    isCustomExtension: true,
    generator: vermilionSealStyle as unknown as VectorGenerator<Record<string, unknown>>,
  }),
  defineStylePack({
    id: 'botanicalCrest',
    creator: 'VectorKit Press',
    packageName: '@vectorkit/style-badges',
    license: 'MIT',
    displayName: 'Botanical Crest',
    zhName: '复古月桂纹章',
    source: 'custom-svg',
    sourceLabel: '自研矢量',
    category: 'badge',
    categoryLabel: '徽章印章',
    capabilities: [],
    description: '经典月桂枝叶环绕盾形徽章与中心星芒/菱形徽记，适合荣誉证书、藏书票与俱乐部标志。',
    artDirection: '古典盾徽 · 放射对称 · 印刷配色',
    recommendedSeeds: ['Guild-1924', 'Laurel-01', 'Crest-Blue', 'Archive-Mark'],
    featuredBackground: 'f5f2ea',
    isCustomExtension: true,
    generator: botanicalCrestStyle as unknown as VectorGenerator<Record<string, unknown>>,
  }),
];
