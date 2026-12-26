import { createAvatar, type Style } from '@dicebear/core';
import * as collection from '@dicebear/collection';
import {
  defineStylePack,
  type StylePack,
  type VectorGenerator,
  type VectorMeta,
  type VectorSchema,
} from '@vectorkit/vector-core';
import { DICEBEAR_COLLECTION_METADATA, type DiceBearMetadataItem } from './dicebearMetadata';

const collectionMap = collection as unknown as Record<string, Style<Record<string, unknown>>>;

/** 外部适配包输出的框架无关插件描述符（零 src/ 依赖，宿主可自由映射） */
export interface AdaptedDiceBearEntry extends DiceBearMetadataItem {
  styleModule: VectorGenerator<Record<string, unknown>>;
}

/**
 * 将单个 DiceBear Style 模块适配为标准的 @vectorkit/vector-core VectorGenerator（适配器模式）
 * 架构边界：本文件是全仓库唯一允许直接 import @dicebear/core 与 @dicebear/collection 的模块。
 * 重要修复：必须经由 createAvatar() 完成 schema 默认参数合并与色彩/概率归一化，
 * 避免直接调用 style.create() 时缺失默认候选数组导致画布空白。
 */
export function wrapDiceBearStyle(
  diceBearStyle: Style<Record<string, unknown>>
): VectorGenerator<Record<string, unknown>> {
  return {
    meta: (diceBearStyle.meta ?? {}) as VectorMeta,
    schema: (diceBearStyle.schema ?? { properties: {} }) as VectorSchema,
    create: ({ prng, options }) => {
      // 将画板级背景/圆角/尺寸交给外层 @vectorkit/vector-core 统一渲染，避免双重背景与双重裁切
      const forwardedOptions: Record<string, unknown> = {
        ...options,
        seed: prng.seed,
        backgroundColor: [],
        radius: 0,
        size: undefined,
        clip: false,
        flip: false,
        rotate: 0,
        scale: 100,
        translateX: 0,
        translateY: 0,
      };

      const avatar = createAvatar(
        diceBearStyle,
        forwardedOptions as Parameters<typeof createAvatar>[1]
      );
      const rawSvg = avatar.toString();
      const json = avatar.toJson();

      const viewBoxMatch = rawSvg.match(/viewBox="([^"]+)"/);
      const shapeMatch = rawSvg.match(/shape-rendering="([^"]+)"/);
      const innerMatch = rawSvg.match(/<svg[^>]*>([\s\S]*)<\/svg>/);

      return {
        attributes: {
          viewBox: viewBoxMatch?.[1] ?? '0 0 200 200',
          fill: 'none',
          ...(shapeMatch ? { 'shape-rendering': shapeMatch[1] } : {}),
        },
        body: innerMatch?.[1] ?? '',
        extra: () => (json.extra ?? {}) as Record<string, unknown>,
      };
    },
  };
}

/**
 * 构建框架无关的 DiceBear 适配条目列表（31 套风格）
 * 移除整个 packages/adapter-dicebear 后，@vectorkit/vector-core 与所有自研包仍可独立运行。
 */
export const DICEBEAR_ADAPTED_ENTRIES: AdaptedDiceBearEntry[] = DICEBEAR_COLLECTION_METADATA.map(
  (item) => {
    const rawStyle = collectionMap[item.id] ?? collectionMap.lorelei;
    return {
      ...item,
      styleModule: wrapDiceBearStyle(rawStyle),
    };
  }
);

/** 标准 StylePack 清单输出：作者与协议从外部库 meta 自动提取 */
export const DICEBEAR_STYLE_PACKS: StylePack[] = DICEBEAR_ADAPTED_ENTRIES.map((entry) =>
  defineStylePack({
    id: entry.id,
    creator: entry.styleModule.meta.creator ?? 'DiceBear Community',
    packageName: entry.packageName,
    license: entry.styleModule.meta.license?.name ?? 'MIT',
    displayName: entry.displayName,
    zhName: entry.zhName,
    source: 'dicebear',
    sourceLabel: 'DiceBear 扩展',
    category: entry.movement,
    categoryLabel: entry.movementLabel,
    capabilities: ['external-adapter'],
    description: entry.curatorialNote,
    artDirection: entry.artDirection,
    recommendedSeeds: entry.recommendedSeeds,
    featuredBackground: entry.featuredBackground,
    isNeutralVariant: entry.isNeutralVariant,
    pairedStyleId: entry.pairedStyleId,
    generator: entry.styleModule,
    codeExport: {
      varName: entry.id,
      importPath: entry.packageName,
      installCommand: `npm install @dicebear/core ${entry.packageName}`,
      supportsCollectionImport: true,
    },
  })
);
