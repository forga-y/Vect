import { defineStylePack, type StylePack, type VectorGenerator } from '@vectorkit/vector-core';
import { arcadeSpriteStyle } from './arcadeSprite';
import { isoVoxelBlockStyle } from './isoVoxelBlock';

export { arcadeSpriteStyle, isoVoxelBlockStyle };

export const PIXEL_STYLE_PACKS: StylePack[] = [
  defineStylePack({
    id: 'arcadeSprite',
    creator: 'VectorKit Bitcraft',
    packageName: '@vectorkit/style-pixel',
    license: 'MIT',
    displayName: 'Arcade Sprite',
    zhName: '复古像素精灵',
    source: 'custom-svg',
    sourceLabel: '自研矢量',
    category: 'pixel',
    categoryLabel: '像素点阵',
    capabilities: [],
    description: '严格整数像素对齐的镜像对称精灵生成器，可为游戏原型、社区头像与开发者档案生成独特角色。',
    artDirection: '整数网格 · 镜像对称 · 锐利点阵',
    recommendedSeeds: ['Bit-Hero', 'Sprite-08', 'Voxel-Cat', 'Quest-42'],
    featuredBackground: 'f1f5f9',
    isCustomExtension: true,
    generator: arcadeSpriteStyle as unknown as VectorGenerator<Record<string, unknown>>,
  }),
  defineStylePack({
    id: 'isoVoxelBlock',
    creator: 'VectorKit Bitcraft',
    packageName: '@vectorkit/style-pixel',
    license: 'MIT',
    displayName: 'Iso Voxel',
    zhName: '微缩体素浮岛',
    source: 'custom-svg',
    sourceLabel: '自研矢量',
    category: 'pixel',
    categoryLabel: '像素点阵',
    capabilities: ['scene-graph'],
    description: '由整数阶等距方块堆叠生成的微型地貌浮岛，支持草地、冰川与沙丘色系切换。',
    artDirection: '体素阶梯 · 三面色块 · 紧凑构图',
    recommendedSeeds: ['Isle-04', 'Frost-Cube', 'Dune-Grid', 'Block-Lab'],
    featuredBackground: 'f3f6f4',
    isCustomExtension: true,
    generator: isoVoxelBlockStyle as unknown as VectorGenerator<Record<string, unknown>>,
  }),
];
