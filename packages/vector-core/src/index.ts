/**
 * @vectorkit/vector-core 统一出口
 * 零第三方依赖的程序化矢量核心库：
 * - types/：通用生成器契约与场景图（Scene Graph）类型
 * - prng/：确定性伪随机数生成器
 * - svg/：安全转义、背景、变换、文档封装与场景图渲染
 * - pipeline/：<defs> 渐变/颗粒/滤镜资源去重注册表
 * - runtime/：统一 renderVector 运行时调度入口
 */
export * from './types/generator';
export * from './types/scene';
export * from './types/stylePack';
export * from './prng/seededPrng';
export * from './svg/escape';
export * from './svg/background';
export * from './svg/transform';
export * from './svg/serialize';
export * from './svg/sceneRenderer';
export * from './pipeline/defsRegistry';
export * from './runtime/renderVector';
