/**
 * @vectorkit/character-kit 角色生成核心引擎统一导出
 * 职责边界：
 * - 仅依赖零外部依赖的 @vectorkit/vector-core；
 * - 仅包含几何算法、骨骼运动学、服装蒙皮、图层次序、兼容校验与 SVG 合成器，不含具体题材素材与 UI；
 * - 严禁依赖外部 src/ 或第三方头像库。
 */
export * from './types';
export * from './geometry/math';
export * from './geometry/camera';
export * from './core/paletteResolver';
export * from './layers/order';
export * from './pose/hands';
export * from './pose/posePresets';
export * from './pose/kinematics';
export * from './rendering/garmentRenderer';
export * from './rendering/templateRenderer';
export * from './compatibility/rules';
export * from './validation/validator';
export * from './registry/assetRegistry';
export * from './composition/composer';
export * from './composition/styleSchema';
export * from './composition/styleFactory';
export * from './export/svgExporter';
