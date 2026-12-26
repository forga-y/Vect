import type { Style, StyleMeta, StyleSchema } from '@dicebear/core';

/**
 * 通用矢量风格 ID（开放字符串联合，不锁死具体第三方实现，便于扩展任意 SVG 插件）
 */
export type SvgStyleId = string;

/**
 * 风格来源分类：区分开源第三方适配（如 DiceBear）、自研通用 SVG 风格、以及内部参数化角色引擎
 */
export type SvgStyleProviderSource = 'custom-svg' | 'dicebear' | 'character-engine';

/**
 * 图形库分类筛选维度
 */
export type MovementId =
  | 'all'
  | 'editorial'
  | 'character'
  | 'doodle'
  | 'geometric'
  | 'pixel';

/**
 * 代码导出配置：声明每个插件在工程片段中的安装方式与导入路径
 */
export interface SvgStyleCodeExportConfig {
  varName: string;
  importPath: string;
  installCommand: string;
  supportsCollectionImport?: boolean;
}

/**
 * 统一 SVG 风格插件契约（Single Source of Truth）
 * 新增任意 SVG 风格包时，只需提供符合该契约的插件定义并注册至适配器即可，无需散改多处映射表。
 */
export interface SvgStylePlugin<TOptions extends Record<string, unknown> = Record<string, unknown>> {
  id: SvgStyleId;
  packageName: string;
  displayName: string;
  zhName: string;
  source: SvgStyleProviderSource;
  /** 面向界面的简明来源标识，如「自研 SVG」「DiceBear 适配」「角色引擎」 */
  sourceLabel: string;
  movement: Exclude<MovementId, 'all'>;
  movementLabel: string;
  curatorialNote: string;
  artDirection: string;
  recommendedSeeds: string[];
  featuredBackground: string;
  isNeutralVariant?: boolean;
  pairedStyleId?: SvgStyleId;
  isCustomExtension?: boolean;
  /** 向后兼容的历史别名：保留运行时渲染能力，但不作为新入口展示 */
  deprecatedAlias?: boolean;
  /** 实际运行时风格渲染内核（遵循 { meta, schema, create } 标准协议） */
  styleModule: Style<TOptions>;
  /** 工程化代码导出配置（缺省时由适配器按包名自动推导） */
  codeExport?: SvgStyleCodeExportConfig;
}

/**
 * 运行时渲染包封装
 */
export interface StyleRuntimeBundle {
  id: SvgStyleId;
  style: Style<Record<string, unknown>>;
  meta: StyleMeta;
  schema: StyleSchema;
}
