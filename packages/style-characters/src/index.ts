/**
 * @vectorkit/style-characters 数据驱动风格与矢量素材包统一出口
 * 架构边界（已拆分为单一职责小模块）：
 * - catalog.ts：一级分类、二级风格 JSON 配置合并与兼容投影
 * - renderers.ts：部件渲染函数聚合与默认注册中心工厂
 * - styleExports.ts：基于 @vectorkit/vector-core 契约的 8 套正式风格及兼容别名导出
 * - manifests/：225 项资产 Manifest 清单
 * 严禁反向依赖外部 src/ 或 @dicebear/core。
 */
export * from './catalog';
export * from './renderers';
export * from './styleExports';
export { CHARACTER_STYLE_PACKS } from './packs';
export { CHARACTER_ASSET_MANIFEST, getAssetLabelMap, getManifestEntry } from '../manifests';
