import {
  validateCategoryConfigs,
  validateSubStyleConfigs,
} from '@vectorkit/character-kit';
import {
  CHARACTER_ASSET_MANIFEST,
  CHARACTER_CATEGORIES,
  CHARACTER_SUB_STYLES,
} from '@vectorkit/style-characters';

/**
 * 工程校验脚本：验证一级风格分类、二级具体风格 JSON 配置、色板与兼容矩阵引用完整性
 * 运行方式：npx tsx scripts/validate-styles.ts
 */
function main() {
  const catRes = validateCategoryConfigs(CHARACTER_CATEGORIES, CHARACTER_SUB_STYLES);
  const subRes = validateSubStyleConfigs(
    CHARACTER_SUB_STYLES,
    CHARACTER_CATEGORIES,
    CHARACTER_ASSET_MANIFEST
  );

  const errors = [...catRes.errors, ...subRes.errors];
  const warnings = [...catRes.warnings, ...subRes.warnings];

  console.log('=== @vectorkit/style-characters 三级风格体系校验 ===');
  console.log(`一级风格分类 (${CHARACTER_CATEGORIES.length}):`);
  for (const cat of CHARACTER_CATEGORIES) {
    console.log(`  - [${cat.id}] ${cat.name} (${cat.englishName}) -> ${cat.subStyleIds.join(', ')}`);
  }

  console.log(`二级具体风格 (${CHARACTER_SUB_STYLES.length}):`);
  for (const sub of CHARACTER_SUB_STYLES) {
    console.log(
      `  - [${sub.id}] ${sub.name} (所属分类: ${sub.categoryId}) | 发型 ${sub.compatibility.hairs.length} 款 · 服饰 ${sub.compatibility.clothings.length} 套`
    );
  }

  if (warnings.length > 0) {
    console.warn('\n警告:');
    for (const w of warnings) {
      console.warn(`  [WARN] ${w.code} (${w.target}): ${w.message}`);
    }
  }

  if (errors.length > 0) {
    console.error('\n校验失败:');
    for (const err of errors) {
      console.error(`  [ERROR] ${err.code} (${err.target}): ${err.message}`);
    }
    process.exit(1);
  }

  console.log('\n[PASS] 一级分类、二级风格与兼容规则全部校验通过。');
}

main();
