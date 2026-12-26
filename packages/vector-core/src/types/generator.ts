/**
 * @vectorkit/vector-core 通用矢量生成器核心契约
 * 架构边界：
 * - 零第三方运行时依赖，不耦合 @dicebear/core、React 或 DOM；
 * - 角色引擎、自定义 SVG 插画、以及外部适配器（如 DiceBear）均通过此契约统一接入。
 */

import type { SvgDefsRegistry } from '../pipeline/defsRegistry';

/** 生成器许可声明 */
export interface VectorLicense {
  name: string;
  url?: string;
}

/** 生成器元信息 */
export interface VectorMeta {
  title?: string;
  creator?: string;
  source?: string;
  homepage?: string;
  license?: VectorLicense;
}

/** 轻量 JSON Schema 属性描述符（供参数面板自动解析与文档生成） */
export interface VectorSchemaProperty {
  type?: 'string' | 'number' | 'integer' | 'boolean' | 'array' | 'object' | string;
  items?: {
    type?: string;
    enum?: unknown[];
    pattern?: string;
  };
  default?: unknown;
  minimum?: number;
  maximum?: number;
  enum?: unknown[];
  description?: string;
}

/** 生成器参数 Schema 契约 */
export interface VectorSchema {
  $schema?: string;
  properties?: Record<string, VectorSchemaProperty>;
}

/** 确定性伪随机数接口（保证相同 seed 生成完全一致的矢量图形） */
export interface SeededPrng {
  readonly seed: string;
  /** 返回 [0, 1) 区间的浮点数 */
  next(): number;
  /** 返回 [min, max] 范围内的随机整数（含端点） */
  integer(min: number, max: number): number;
  /** 按百分比概率（0-100）返回布尔值 */
  bool(likelihood?: number): boolean;
  /** 从候选列表中确定性选取一项；若列表为空则返回 fallback */
  pick<T>(items: readonly T[], fallback: T): T;
}

/** 所有矢量生成器共享的画板级通用选项 */
export interface VectorFrameOptions {
  seed?: string;
  flip?: boolean;
  rotate?: number;
  scale?: number;
  radius?: number;
  translateX?: number;
  translateY?: number;
  backgroundColor?: string[];
  backgroundType?: string[];
  backgroundRotation?: number[];
  size?: number;
  clip?: boolean;
}

/** 单个生成器 create() 阶段返回的核心片段 */
export interface VectorCreateResult {
  attributes: {
    viewBox: string;
    fill?: string;
    [attr: string]: string | number | undefined;
  };
  /** 矢量主体标记（不包含外层 <svg> 标签） */
  body: string;
  /** 可选附加 <defs> 片段（渐变、滤镜、纹理、裁切蒙版） */
  defs?: string;
  /** 返回当前渲染实际采纳的随机特征快照，供前端面板锁定与回显 */
  extra?: () => Record<string, unknown>;
}

/** 通用矢量生成器接口：统一描述任意程序化矢量风格（不限于角色或头像） */
export interface VectorGenerator<
  TOptions extends object = Record<string, unknown>,
> {
  meta: VectorMeta;
  schema: VectorSchema;
  create(ctx: {
    prng: SeededPrng;
    options: Partial<TOptions> & VectorFrameOptions;
    /** 顶层 <defs> 注册表，供生成器提升渐变、滤镜与裁切蒙版（避免在 body 内联 <defs>） */
    defs?: SvgDefsRegistry;
  }): VectorCreateResult;
}

/** 经过外层画板包装后的完整渲染产物 */
export interface VectorRenderResult {
  /** 完整独立可保存的 <svg> 字符串 */
  svg: string;
  /** 可直接用于 <img src="..."> 的 SVG Data URI */
  dataUri: string;
  /** 实际生效的特征快照 */
  extra: Record<string, unknown>;
}
