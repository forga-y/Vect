import {
  validateAssetManifest,
  validateRegistryCompleteness,
} from '@vectorkit/character-kit';
import {
  CHARACTER_ASSET_MANIFEST,
  DEFAULT_CHARACTER_REGISTRY,
} from '@vectorkit/style-characters';

/**
 * 工程校验脚本：验证底层 SVG 素材清单（Manifest）唯一性、插槽规范性及渲染器完备性
 * 运行方式：npx tsx scripts/validate-assets.ts
 */
function main() {
  const manifestRes = validateAssetManifest(CHARACTER_ASSET_MANIFEST);
  const registryRes = validateRegistryCompleteness(DEFAULT_CHARACTER_REGISTRY);

  const allErrors = [...manifestRes.errors, ...registryRes.errors];
  const allWarnings = [...manifestRes.warnings, ...registryRes.warnings];

  const bySlot = new Map<string, number>();
  for (const item of CHARACTER_ASSET_MANIFEST) {
    bySlot.set(item.slot, (bySlot.get(item.slot) ?? 0) + 1);
  }

  console.log('=== @vectorkit/style-characters 素材清单校验 ===');
  console.log(`总计登记素材条目: ${CHARACTER_ASSET_MANIFEST.length}`);
  for (const [slot, count] of bySlot.entries()) {
    console.log(`  - ${slot}: ${count}`);
  }

  if (allWarnings.length > 0) {
    console.warn('\n警告:');
    for (const w of allWarnings) {
      console.warn(`  [WARN] ${w.code} (${w.target}): ${w.message}`);
    }
  }

  if (allErrors.length > 0) {
    console.error('\n校验失败:');
    for (const err of allErrors) {
      console.error(`  [ERROR] ${err.code} (${err.target}): ${err.message}`);
    }
    process.exit(1);
  }

  console.log('\n[PASS] 所有素材条目与 SVG 渲染器映射均完整通过校验。');
}

main();
