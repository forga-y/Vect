import type {
  StylePackCapability,
  VectorGenerator,
  VectorMeta,
  VectorSchema,
} from '@vectorkit/vector-core';

/**
 * 通用矢量风格 ID（开放字符串联合，不锁死具体第三方实现，便于扩展任意 SVG 插件）
 */
export type SvgStyleId = string;

/**
 * 风格来源分类：区分自研通用 SVG 风格、第三方开源适配（如 DiceBear）、以及内部参数化角色引擎
 */
export type SvgStyleProviderSource = 'custom-svg' | 'dicebear' | 'character-kit';

/**
 * 图形库分类筛选维度
 */
export type MovementId =
  | 'all'
  | 'character'
  | 'illustration'
  | 'icon'
  | 'pattern'
  | 'scene'
  | 'badge'
  | 'pixel'
  | 'diagram'
  | 'editorial'
  | 'doodle'
  | 'geometric';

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
 * 统一 SVG 风格插件契约（基于零依赖 @vectorkit/vector-core 的 VectorGenerator 与 StylePack）
 * 新增任意创作者风格包时，只需提供标准 StylePack 并经 registerStylePack() 挂载。
 */
export interface SvgStylePlugin<
  TOptions extends object = Record<string, unknown>,
> {
  id: SvgStyleId;
  /** 创作者或工作室名称（来自 StylePack 清单） */
  creator?: string;
  /** 该风格按需依赖的可选底层能力（如 rig / manifest / patterns / filters） */
  capabilities?: StylePackCapability[];
  packageName: string;
  displayName: string;
  zhName: string;
  source: SvgStyleProviderSource;
  /** 面向界面的简明来源标识，如「自研 SVG」「DiceBear 扩展」「内部角色引擎」 */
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
  /** 实际运行时矢量生成器内核（遵循 @vectorkit/vector-core VectorGenerator 协议） */
  styleModule: VectorGenerator<TOptions>;
  /** 工程化代码导出配置（缺省时由适配器按包名自动推导） */
  codeExport?: SvgStyleCodeExportConfig;
}

/**
 * 运行时渲染包封装
 */
export interface StyleRuntimeBundle {
  id: SvgStyleId;
  style: VectorGenerator<Record<string, unknown>>;
  meta: VectorMeta;
  schema: VectorSchema;
}
