import type { Style } from '@dicebear/core';
import {
  CHARACTER_CATEGORIES,
  CHARACTER_STYLE_EXPORTS,
  CHARACTER_SUB_STYLES,
  characterClaySketchStyle,
  characterFigureStyle,
  characterPortraitStyle,
  chineseCharacterClaySketchStyle,
  chineseCharacterFigureStyle,
  chineseCharacterPortraitStyle,
} from '@character-data';
import type { SvgStylePlugin } from '../types';

const CHARACTER_CODE_INSTALL =
  'npm install @dicebear/core  # 搭配独立引擎 @character-engine 与数据包 @character-data 运行';

const categoryMap = new Map(CHARACTER_CATEGORIES.map((c) => [c.id, c]));

/**
 * 内部参数化角色引擎适配器（由数据层 @character-data 驱动注册）
 * 架构边界说明（风格优先 · 四大一级分类 × 八套商业级二级风格）：
 * 1. 所有正式角色主风格由 `@character-data` 的 `CHARACTER_SUB_STYLES` 自动投影注册；
 * 2. 「半身特写 / 全身立绘」与「精绘彩稿 / 素白白模 / 矢量墨线稿」均作为同角色的正交视口参数；
 * 3. 历史拆分的 Portrait / Figure / ClaySketch 保留为 deprecatedAlias 兼容别名。
 */
const CANONICAL_CHARACTER_PLUGINS: SvgStylePlugin[] = CHARACTER_SUB_STYLES.map((sub) => {
  const category = categoryMap.get(sub.categoryId);
  const runtimeExport = CHARACTER_STYLE_EXPORTS[sub.id];
  return {
    id: sub.id as SvgStylePlugin['id'],
    packageName: `packages/character-data/${sub.categoryId}/${sub.id}`,
    displayName: sub.englishName,
    zhName: category ? `${category.name} · ${sub.name}` : sub.name,
    source: 'character-engine',
    sourceLabel: '内部角色引擎',
    movement: 'editorial',
    movementLabel: '角色引擎',
    curatorialNote: sub.curatorialNote,
    artDirection: sub.artDirection,
    recommendedSeeds: sub.recommendedSeeds,
    featuredBackground: sub.featuredBackground,
    isCustomExtension: true,
    styleModule: runtimeExport.style as unknown as Style<Record<string, unknown>>,
    codeExport: {
      varName: runtimeExport.varName,
      importPath: '@character-data',
      installCommand: CHARACTER_CODE_INSTALL,
    },
  };
});

export const CHARACTER_ENGINE_PLUGINS: SvgStylePlugin[] = [
  ...CANONICAL_CHARACTER_PLUGINS,

  // ==================== 历史分拆 ID 向后兼容别名（不进入主动创建或导航展示） ====================
  {
    id: 'characterPortrait',
    packageName: 'packages/character-data/urban/characterModern',
    displayName: 'Modern Urban (Portrait Alias)',
    zhName: '现代都市 · 半身兼容别名',
    source: 'character-engine',
    sourceLabel: '内部角色引擎',
    movement: 'editorial',
    movementLabel: '角色引擎',
    curatorialNote: '现代都市半身视角兼容别名，已收拢至 characterModern 统一风格。',
    artDirection: '兼容别名',
    recommendedSeeds: ['Studio-Muse'],
    featuredBackground: 'dbeafe',
    deprecatedAlias: true,
    isCustomExtension: true,
    styleModule: characterPortraitStyle as unknown as Style<Record<string, unknown>>,
    codeExport: {
      varName: 'characterPortraitStyle',
      importPath: '@character-data',
      installCommand: CHARACTER_CODE_INSTALL,
    },
  },
  {
    id: 'characterFigure',
    packageName: 'packages/character-data/urban/characterModern',
    displayName: 'Modern Urban (Figure Alias)',
    zhName: '现代都市 · 全身兼容别名',
    source: 'character-engine',
    sourceLabel: '内部角色引擎',
    movement: 'editorial',
    movementLabel: '角色引擎',
    curatorialNote: '现代都市全身视角兼容别名，已收拢至 characterModern 统一风格。',
    artDirection: '兼容别名',
    recommendedSeeds: ['Trench-Walk'],
    featuredBackground: 'eef1f4',
    deprecatedAlias: true,
    isCustomExtension: true,
    styleModule: characterFigureStyle as unknown as Style<Record<string, unknown>>,
    codeExport: {
      varName: 'characterFigureStyle',
      importPath: '@character-data',
      installCommand: CHARACTER_CODE_INSTALL,
    },
  },
  {
    id: 'chineseCharacterPortrait',
    packageName: 'packages/character-data/chinese/characterChinese',
    displayName: 'Neo-Chinese (Portrait Alias)',
    zhName: '东方新中式 · 半身兼容别名',
    source: 'character-engine',
    sourceLabel: '内部角色引擎',
    movement: 'editorial',
    movementLabel: '角色引擎',
    curatorialNote: '东方新中式半身视角兼容别名，已收拢至 characterChinese 统一风格。',
    artDirection: '兼容别名',
    recommendedSeeds: ['Suzhou-Rain'],
    featuredBackground: 'f5f1e8',
    deprecatedAlias: true,
    isCustomExtension: true,
    styleModule: chineseCharacterPortraitStyle as unknown as Style<Record<string, unknown>>,
    codeExport: {
      varName: 'chineseCharacterPortraitStyle',
      importPath: '@character-data',
      installCommand: CHARACTER_CODE_INSTALL,
    },
  },
  {
    id: 'chineseCharacterFigure',
    packageName: 'packages/character-data/chinese/characterChinese',
    displayName: 'Neo-Chinese (Figure Alias)',
    zhName: '东方新中式 · 全身兼容别名',
    source: 'character-engine',
    sourceLabel: '内部角色引擎',
    movement: 'editorial',
    movementLabel: '角色引擎',
    curatorialNote: '东方新中式全身视角兼容别名，已收拢至 characterChinese 统一风格。',
    artDirection: '兼容别名',
    recommendedSeeds: ['Song-Atelier'],
    featuredBackground: 'e8ece6',
    deprecatedAlias: true,
    isCustomExtension: true,
    styleModule: chineseCharacterFigureStyle as unknown as Style<Record<string, unknown>>,
    codeExport: {
      varName: 'chineseCharacterFigureStyle',
      importPath: '@character-data',
      installCommand: CHARACTER_CODE_INSTALL,
    },
  },
  {
    id: 'characterClaySketch',
    packageName: 'packages/character-data/urban/characterModern',
    displayName: 'Modern Urban (Clay Alias)',
    zhName: '现代都市 · 白模兼容别名',
    source: 'character-engine',
    sourceLabel: '内部角色引擎',
    movement: 'editorial',
    movementLabel: '角色引擎',
    curatorialNote: '现代角色白模参考形态兼容别名，底层已统一至通用渲染形式通道。',
    artDirection: '兼容别名',
    recommendedSeeds: ['Pose-Study-04'],
    featuredBackground: 'f8f7f4',
    deprecatedAlias: true,
    isCustomExtension: true,
    styleModule: characterClaySketchStyle as unknown as Style<Record<string, unknown>>,
    codeExport: {
      varName: 'characterClaySketchStyle',
      importPath: '@character-data',
      installCommand: CHARACTER_CODE_INSTALL,
    },
  },
  {
    id: 'chineseCharacterClaySketch',
    packageName: 'packages/character-data/chinese/characterChinese',
    displayName: 'Neo-Chinese (Clay Alias)',
    zhName: '东方新中式 · 白模兼容别名',
    source: 'character-engine',
    sourceLabel: '内部角色引擎',
    movement: 'editorial',
    movementLabel: '角色引擎',
    curatorialNote: '东方角色白模参考形态兼容别名，底层已统一至通用渲染形式通道。',
    artDirection: '兼容别名',
    recommendedSeeds: ['Eastern-Clay-01'],
    featuredBackground: 'f8f7f4',
    deprecatedAlias: true,
    isCustomExtension: true,
    styleModule: chineseCharacterClaySketchStyle as unknown as Style<Record<string, unknown>>,
    codeExport: {
      varName: 'chineseCharacterClaySketchStyle',
      importPath: '@character-data',
      installCommand: CHARACTER_CODE_INSTALL,
    },
  },
];
