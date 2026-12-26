import type {
  AssetManifestEntry,
  AssetSlotId,
  CompatibilityPairRule,
  SubStyleConfig,
} from '../types';

/**
 * 检验指定素材是否被某二级子风格允许使用
 */
export function isAssetAllowedInSubStyle(
  slot: AssetSlotId,
  assetId: string,
  subStyle: SubStyleConfig
): boolean {
  if (slot === 'accessories' && assetId === 'none') {
    return true;
  }
  const rules = subStyle.compatibility;
  switch (slot) {
    case 'face':
      return rules.faces.includes(assetId as never);
    case 'eyes':
      return rules.eyes.includes(assetId as never);
    case 'brows':
      return rules.brows.includes(assetId as never);
    case 'nose':
      return rules.noses.includes(assetId as never);
    case 'mouth':
      return rules.mouths.includes(assetId as never);
    case 'cheek':
      return rules.cheeks.includes(assetId as never);
    case 'hair':
      return rules.hairs.includes(assetId as never);
    case 'clothing':
      return rules.clothings.includes(assetId as never);
    case 'shoes':
      return rules.shoes.includes(assetId as never);
    case 'accessories':
      return rules.accessories.includes(assetId as never);
    default:
      return false;
  }
}

/**
 * 判断一组已选部件是否触及子风格的互斥规则（incompatiblePairs）
 */
export function checkPairCompatibility(
  selection: Partial<Record<AssetSlotId, string>>,
  subStyle: SubStyleConfig
): { compatible: boolean; conflicts: CompatibilityPairRule[] } {
  const rules = subStyle.compatibility.incompatiblePairs ?? [];
  const conflicts: CompatibilityPairRule[] = [];

  for (const rule of rules) {
    const sourceVal = selection[rule.sourceSlot];
    const targetVal = selection[rule.targetSlot];
    if (sourceVal === rule.sourceId && targetVal && rule.targetIds.includes(targetVal)) {
      conflicts.push(rule);
    }
  }

  return {
    compatible: conflicts.length === 0,
    conflicts,
  };
}

/**
 * 若当前所选素材与新子风格或互斥规则不兼容，回退到子风格允许的首个合规默认素材
 */
export function resolveCompatibleAsset(
  slot: AssetSlotId,
  preferredId: string | undefined,
  subStyle: SubStyleConfig,
  selectionContext?: Partial<Record<AssetSlotId, string>>
): string {
  const pool = getSubStyleSlotPool(subStyle, slot);
  const fallback = pool[0] ?? 'none';
  if (!preferredId || !pool.includes(preferredId)) {
    return fallback;
  }
  if (selectionContext) {
    const check = checkPairCompatibility(
      { ...selectionContext, [slot]: preferredId },
      subStyle
    );
    if (!check.compatible) {
      return fallback;
    }
  }
  return preferredId;
}

export function getSubStyleSlotPool(
  subStyle: SubStyleConfig,
  slot: AssetSlotId
): string[] {
  const rules = subStyle.compatibility;
  switch (slot) {
    case 'face':
      return rules.faces;
    case 'eyes':
      return rules.eyes;
    case 'brows':
      return rules.brows;
    case 'nose':
      return rules.noses;
    case 'mouth':
      return rules.mouths;
    case 'cheek':
      return rules.cheeks;
    case 'hair':
      return rules.hairs;
    case 'clothing':
      return rules.clothings;
    case 'shoes':
      return rules.shoes;
    case 'accessories':
      return rules.accessories;
    default:
      return [];
  }
}

/** 按插槽、二级风格或子分类过滤素材清单 */
export function filterManifestAssets(
  manifest: AssetManifestEntry[],
  query: {
    slot?: AssetSlotId;
    subCategory?: string;
    subStyleId?: string;
    categoryId?: string;
  }
): AssetManifestEntry[] {
  return manifest.filter((entry) => {
    if (query.slot && entry.slot !== query.slot) return false;
    if (query.subCategory && entry.subCategory !== query.subCategory) return false;
    if (query.categoryId && entry.categoryId !== 'common' && entry.categoryId !== query.categoryId) {
      return false;
    }
    if (query.subStyleId && !entry.subStyles.includes(query.subStyleId)) return false;
    return true;
  });
}
