/**
 * @vectorkit/vector-core 通用场景图（Scene Graph）类型定义
 * 设计目标：
 * - 让角色、商业编辑插画、植物场景、复古印刷海报共用同一套抽象图层树；
 * - 为后续接入 Paper.js / Rough.js / Canvas 纹理与过滤管线预留稳定数据边界。
 */

/** 二维仿射变换参数 */
export interface Transform2D {
  x?: number;
  y?: number;
  rotation?: number;
  scaleX?: number;
  scaleY?: number;
  originX?: number;
  originY?: number;
}

/** 任意比例画板规格（不再局限于正方形头像） */
export interface ArtboardSpec {
  width: number;
  height: number;
  viewBox: string;
  background?: string;
}

/** 场景节点基础字段 */
interface SceneNodeBase {
  id: string;
  label?: string;
  transform?: Transform2D;
  opacity?: number;
  /** 可选混合模式（如 multiply / screen / overlay） */
  blendMode?: string;
  /** 关联到 <defs> 注册表的滤镜 ID（如颗粒噪点、柔和阴影） */
  filterId?: string;
  /** 关联到 <defs> 注册表的裁切路径 ID */
  clipPathId?: string;
  visible?: boolean;
}

/** 组合分组节点：承载子图层与局部坐标系 */
export interface GroupNode extends SceneNodeBase {
  kind: 'group';
  children: SceneNode[];
}

/** 原生 SVG 片段节点：兼容手写路径、模板或第三方适配输出 */
export interface SvgFragmentNode extends SceneNodeBase {
  kind: 'fragment';
  markup: string;
}

/** 通用路径图元节点：可供后续 Rough.js / Paper.js 后端二次风格化 */
export interface PathNode extends SceneNodeBase {
  kind: 'path';
  d: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  strokeLinecap?: 'butt' | 'round' | 'square';
  strokeLinejoin?: 'miter' | 'round' | 'bevel';
}

/** 通用场景图联合节点 */
export type SceneNode = GroupNode | SvgFragmentNode | PathNode;
