import { getSubStyleSlotPool } from '../compatibility/rules';
import type { CharacterEngineRegistry } from '../registry/assetRegistry';
import type {
  AssetManifestEntry,
  AssetSlotId,
  CategoryConfig,
  SubStyleConfig,
  ValidationIssue,
  ValidationResult,
} from '../types';

const VALID_SLOTS: AssetSlotId[] = [
  'face',
  'eyes',
  'brows',
  'nose',
  'mouth',
  'cheek',
  'hair',
  'clothing',
  'shoes',
  'accessories',
];

function finalizeValidation(issues: ValidationIssue[]): ValidationResult {
  const errors = issues.filter((item) => item.level === 'error');
  const warnings = issues.filter((item) => item.level === 'warning');
  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/** 校验一级风格分类结构合法性及子风格引用闭环 */
export function validateCategoryConfigs(
  categories: CategoryConfig[],
  subStyles: SubStyleConfig[]
): ValidationResult {
  const issues: ValidationIssue[] = [];
  const seenIds = new Set<string>();
  const subStyleIds = new Set(subStyles.map((s) => s.id));

  for (const cat of categories) {
    if (!cat.id || !cat.name) {
      issues.push({
        level: 'error',
        code: 'CATEGORY_MISSING_FIELDS',
        target: cat.id || '<unknown>',
        message: '一级风格分类缺少必填字段 id 或 name',
      });
    }
    if (seenIds.has(cat.id)) {
      issues.push({
        level: 'error',
        code: 'CATEGORY_DUPLICATE_ID',
        target: cat.id,
        message: `一级风格分类 ID 重复：${cat.id}`,
      });
    }
    seenIds.add(cat.id);

    if (!cat.subStyleIds.length) {
      issues.push({
        level: 'warning',
        code: 'CATEGORY_EMPTY_SUBSTYLES',
        target: cat.id,
        message: `一级风格分类 ${cat.id} 尚未绑定任何二级风格`,
      });
    }

    for (const subId of cat.subStyleIds) {
      if (!subStyleIds.has(subId)) {
        issues.push({
          level: 'error',
          code: 'CATEGORY_MISSING_SUBSTYLE',
          target: `${cat.id}->${subId}`,
          message: `一级分类 ${cat.id} 引用的二级风格 ${subId} 未注册`,
        });
      }
    }
  }

  return finalizeValidation(issues);
}

/** 校验二级具体风格的视觉配置、色板与兼容资产清单 */
export function validateSubStyleConfigs(
  subStyles: SubStyleConfig[],
  categories: CategoryConfig[],
  manifest: AssetManifestEntry[]
): ValidationResult {
  const issues: ValidationIssue[] = [];
  const categoryIds = new Set(categories.map((c) => c.id));
  const seenSubIds = new Set<string>();

  const assetIndex = new Map<string, AssetManifestEntry>();
  for (const entry of manifest) {
    assetIndex.set(`${entry.slot}:${entry.id}`, entry);
  }

  for (const sub of subStyles) {
    if (seenSubIds.has(sub.id)) {
      issues.push({
        level: 'error',
        code: 'SUBSTYLE_DUPLICATE_ID',
        target: sub.id,
        message: `二级风格 ID 重复：${sub.id}`,
      });
    }
    seenSubIds.add(sub.id);

    if (!categoryIds.has(sub.categoryId)) {
      issues.push({
        level: 'error',
        code: 'SUBSTYLE_ORPHAN_CATEGORY',
        target: sub.id,
        message: `二级风格 ${sub.id} 指向不存在的一级分类 ${sub.categoryId}`,
      });
    }

    if (!sub.visualRules.poses.length || !sub.visualRules.bodyTypes.length) {
      issues.push({
        level: 'error',
        code: 'SUBSTYLE_EMPTY_RIG_RULES',
        target: sub.id,
        message: `二级风格 ${sub.id} 的骨骼体态或姿态池不能为空`,
      });
    }

    const colorKeys = Object.entries(sub.palette);
    for (const [k, swatches] of colorKeys) {
      if (!Array.isArray(swatches) || swatches.length === 0) {
        issues.push({
          level: 'error',
          code: 'SUBSTYLE_EMPTY_PALETTE',
          target: `${sub.id}.palette.${k}`,
          message: `二级风格 ${sub.id} 的色板字段 ${k} 不能为空`,
        });
      }
    }

    for (const slot of VALID_SLOTS) {
      const ids = getSubStyleSlotPool(sub, slot);
      if (!ids.length) {
        issues.push({
          level: 'error',
          code: 'SUBSTYLE_EMPTY_SLOT',
          target: `${sub.id}.${slot}`,
          message: `二级风格 ${sub.id} 在插槽 ${slot} 上未配置任何可用素材`,
        });
      }
      for (const id of ids) {
        if (slot === 'accessories' && id === 'none') continue;
        if (!assetIndex.has(`${slot}:${id}`)) {
          issues.push({
            level: 'error',
            code: 'SUBSTYLE_UNKNOWN_ASSET',
            target: `${sub.id}.${slot}:${id}`,
            message: `二级风格 ${sub.id} 引用的素材 ${slot}:${id} 未在 Manifest 中登记`,
          });
        }
      }
    }
  }

  return finalizeValidation(issues);
}

/** 校验底层素材清单唯一性、插槽规范性与锚点 */
export function validateAssetManifest(
  manifest: AssetManifestEntry[]
): ValidationResult {
  const issues: ValidationIssue[] = [];
  const seenKeys = new Set<string>();

  for (const entry of manifest) {
    const compositeKey = `${entry.slot}:${entry.id}`;
    if (!entry.id || !entry.name) {
      issues.push({
        level: 'error',
        code: 'ASSET_MISSING_IDENTITY',
        target: compositeKey,
        message: '素材条目缺少 id 或 name',
      });
    }
    if (seenKeys.has(compositeKey)) {
      issues.push({
        level: 'error',
        code: 'ASSET_DUPLICATE_KEY',
        target: compositeKey,
        message: `同一插槽下的素材 ID 重复：${compositeKey}`,
      });
    }
    seenKeys.add(compositeKey);

    if (!VALID_SLOTS.includes(entry.slot)) {
      issues.push({
        level: 'error',
        code: 'ASSET_INVALID_SLOT',
        target: compositeKey,
        message: `未知的素材插槽类型：${entry.slot}`,
      });
    }
    if (!entry.subStyles.length) {
      issues.push({
        level: 'warning',
        code: 'ASSET_UNREFERENCED',
        target: compositeKey,
        message: `素材 ${compositeKey} 未归属任何二级风格`,
      });
    }
  }

  return finalizeValidation(issues);
}

/** 校验注册中心是否已为所有 Manifest 声明的素材绑定了对应 SVG 渲染器 */
export function validateRegistryCompleteness(
  registry: CharacterEngineRegistry
): ValidationResult {
  const issues: ValidationIssue[] = [];
  const categories = registry.getCategories();
  const subStyles = registry.getSubStyles();
  const manifest = registry.getManifest();

  const catRes = validateCategoryConfigs(categories, subStyles);
  const subRes = validateSubStyleConfigs(subStyles, categories, manifest);
  const assetRes = validateAssetManifest(manifest);
  issues.push(...catRes.errors, ...catRes.warnings);
  issues.push(...subRes.errors, ...subRes.warnings);
  issues.push(...assetRes.errors, ...assetRes.warnings);

  for (const entry of manifest) {
    if (!registry.hasRendererForAsset(entry.slot, entry.id)) {
      issues.push({
        level: 'error',
        code: 'RENDERER_MISSING',
        target: `${entry.slot}:${entry.id}`,
        message: `Manifest 中声明的素材 ${entry.slot}:${entry.id} 缺少对应的矢量渲染函数`,
      });
    }
  }

  return finalizeValidation(issues);
}
