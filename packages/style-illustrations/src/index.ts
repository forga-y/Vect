/**
 * @vectorkit/style-illustrations 对外统一出口
 * 架构边界：仅依赖零第三方库 @vectorkit/vector-core，不引用任何 React、DOM 或 src/ 应用层代码。
 * 可直接独立分发至 Node.js CLI、Next.js、Vue 或其他矢量渲染宿主。
 */
export { bauhausPosterStyle, type BauhausPosterOptions } from './bauhausPoster';
export { botanicalStillStyle, type BotanicalStillOptions } from './botanicalStill';
export { coutureCroquisStyle } from './coutureCroquis';
export { notionColorStyle, type NotionColorOptions } from './notionColor';
export { topoFieldStyle, type TopoFieldOptions } from './topoField';
export { ILLUSTRATION_STYLE_PACKS } from './packs';

export {
  COUTURE_MANIFEST,
  COUTURE_RIG_SPEC,
  DEFAULT_COUTURE_LAYER_MASK,
  createCoutureCroquis,
  renderCoutureLayerPreview,
  type CoutureLayerMask,
  type CoutureOutfitSetId,
} from './coutureCroquis/engine';

export type {
  CoutureColorwayId,
  CoutureCroquisOptions,
  CoutureHeadwearId,
  CoutureManifest,
  CouturePoseId,
  CouturePropId,
  CoutureRigSpec,
  CoutureShoeId,
} from './coutureCroquis/types';
