/**
 * @vectorkit/adapter-dicebear 对外统一出口
 * 全仓库唯一允许引入 @dicebear/* 的独立适配包；不引用任何 React、DOM 或 src/ 应用层代码。
 */
export {
  DICEBEAR_ADAPTED_ENTRIES,
  DICEBEAR_STYLE_PACKS,
  wrapDiceBearStyle,
  type AdaptedDiceBearEntry,
} from './dicebearBridge';
export {
  DICEBEAR_COLLECTION_METADATA,
  type DiceBearMetadataItem,
  type DiceBearMovementId,
} from './dicebearMetadata';
