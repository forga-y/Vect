import type { VectorGenerator } from './generator';

/**
 * 开放式创作者风格包协议（StylePack）
 *
 * 设计理念：
 * - 底层只有一个开源渲染引擎（@vectorkit/vector-core）；
 * - 骨骼/姿态/换装约束等仅作为风格包按需声明的可选能力（capabilities）；
 * - 每一个 StylePack 自包含作者、协议、品类、说明、Schema 与渲染函数，
 *   Web 平台只需发现并加载标准 StylePack，无需为不同来源手写硬编码适配器。
 */

export type StylePackCategory =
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

export type StylePackSource = 'custom-svg' | 'character-kit' | 'dicebear';

export type StylePackCapability =
  | 'scene-graph'
  | 'rig'
  | 'manifest'
  | 'patterns'
  | 'filters'
  | 'multi-mode'
  | 'external-adapter';

export interface StylePackCodeExport {
  varName: string;
  importPath: string;
  installCommand: string;
  supportsCollectionImport?: boolean;
}

export interface StylePack<TOptions extends object = Record<string, unknown>> {
  id: string;
  /** 风格创作者或工作室名称（同一作者可发布多个 StylePack） */
  creator: string;
  /** 所属开源或本地包名 */
  packageName: string;
  /** 协议名称，如 MIT / CC0 / CC BY 4.0 */
  license: string;
  displayName: string;
  zhName: string;
  /** 面向 UI 的简明来源标签 */
  source: StylePackSource;
  sourceLabel: string;
  /** 品类维度（角色只是其中一类风格，不再割裂为另一套引擎） */
  category: StylePackCategory;
  categoryLabel: string;
  /** 该风格按需依赖的可选底层能力 */
  capabilities: StylePackCapability[];
  description: string;
  artDirection: string;
  recommendedSeeds: string[];
  featuredBackground: string;
  isNeutralVariant?: boolean;
  pairedStyleId?: string;
  isCustomExtension?: boolean;
  deprecatedAlias?: boolean;
  /** 标准 @vectorkit/vector-core 生成器实现 */
  generator: VectorGenerator<TOptions>;
  codeExport?: StylePackCodeExport;
}

/** 轻量校验与类型收窄辅助函数（方便任意外部设计师包直接导出） */
export function defineStylePack<TOptions extends object = Record<string, unknown>>(
  pack: StylePack<TOptions>
): StylePack<TOptions> {
  return pack;
}
