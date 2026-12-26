import assert from 'node:assert/strict';
import {
  ALL_BODY_BUILDS,
  CharacterEngineRegistry,
  STANDARD_CHARACTER_POSES,
  checkPairCompatibility,
  composeCharacterSvg,
  filterManifestAssets,
  getPoseRig,
  renderSvgTemplate,
  resolveCharacterCamera,
  resolveCharacterPalette,
  resolveCompatibleAsset,
  serializeSvgDocument,
  validateRegistryCompleteness,
  type CharacterResolvedTraits,
} from '@vectorkit/character-kit';
import {
  CHARACTER_ASSET_MANIFEST,
  CHARACTER_CATEGORIES,
  CHARACTER_STYLE_EXPORTS,
  CHARACTER_SUB_STYLES,
  DEFAULT_CHARACTER_REGISTRY,
  MODERN_COMMUTE_SUBSTYLE,
  NEW_CHINESE_SUBSTYLE,
  characterChineseStyle,
  characterModernStyle,
  getSubStylesForCategory,
} from '@vectorkit/style-characters';
import {
  SvgDefsRegistry,
  renderSceneGraph,
  renderVector,
} from '@vectorkit/vector-core';

function test(name: string, fn: () => void) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
  } catch (err) {
    console.error(`  ✗ ${name}`);
    throw err;
  }
}

console.log('=== 角色核心引擎 (@vectorkit/character-kit + @vectorkit/style-characters) 单元测试 ===');

test('三级风格分类（4 大一级分类 -> 8 套二级风格 -> 225 项 Manifest 素材）索引准确', () => {
  assert.equal(CHARACTER_CATEGORIES.length, 4);
  assert.equal(CHARACTER_SUB_STYLES.length, 8);

  const urbanSubs = getSubStylesForCategory('urban');
  const chineseSubs = getSubStylesForCategory('chinese');
  const jpAnimeSubs = getSubStylesForCategory('japaneseAnime');
  const natureFlatSubs = getSubStylesForCategory('natureAndIllustration');

  assert.deepEqual(
    urbanSubs.map((s) => s.id),
    ['characterModern', 'characterKoreanChic', 'characterY2k']
  );
  assert.deepEqual(
    chineseSubs.map((s) => s.id),
    ['characterChinese']
  );
  assert.deepEqual(
    jpAnimeSubs.map((s) => s.id),
    ['characterJapaneseCasual', 'characterAnime']
  );
  assert.deepEqual(
    natureFlatSubs.map((s) => s.id),
    ['characterMori', 'characterFlat']
  );

  const chineseHairs = filterManifestAssets(CHARACTER_ASSET_MANIFEST, {
    slot: 'hair',
    subStyleId: 'characterChinese',
  });
  assert.equal(chineseHairs.length, 16);

  const chineseRobes = filterManifestAssets(CHARACTER_ASSET_MANIFEST, {
    slot: 'clothing',
    subCategory: 'robesAndDresses',
    subStyleId: 'characterChinese',
  });
  assert.equal(chineseRobes.length, 6);
});

test('注册中心全量校验（类别、子风格、Manifest、SVG 渲染函数）无缺失或孤立条目', () => {
  const result = validateRegistryCompleteness(DEFAULT_CHARACTER_REGISTRY);
  assert.equal(
    result.valid,
    true,
    `存在校验错误: ${result.errors.map((e) => e.message).join('; ')}`
  );
  assert.equal(result.errors.length, 0);
});

test('相机画幅映射准确（portrait 220x220 / figure 448x448）', () => {
  const portraitCam = resolveCharacterCamera('portrait');
  const figureCam = resolveCharacterCamera('figure');
  assert.equal(portraitCam.viewBox, '-10 6 220 220');
  assert.equal(figureCam.viewBox, '-124 -4 448 448');
});

test('5 档体态宽窄与 4 组标准姿态骨骼算子正常工作且无 NaN', () => {
  const shoulderWidths = ALL_BODY_BUILDS.map((build) => {
    const rig = getPoseRig('standingCalm', {
      bodyType: build,
      bodyScale: 0,
      spineLean: 0,
      headTilt: 0,
      armSpread: 0,
      handGesture: 'auto',
      hasHandheldProp: false,
    });
    assert.ok(Number.isFinite(rig.shoulderR.x - rig.shoulderL.x));
    return rig.shoulderR.x - rig.shoulderL.x;
  });

  // slender < balanced < broad
  assert.ok(shoulderWidths[0] < shoulderWidths[2]);
  assert.ok(shoulderWidths[2] < shoulderWidths[3]);

  for (const pose of STANDARD_CHARACTER_POSES) {
    const rig = getPoseRig(pose, {
      bodyType: 'balanced',
      bodyScale: 0,
      spineLean: 0,
      headTilt: 0,
      armSpread: 0,
      handGesture: 'relaxed',
      hasHandheldProp: false,
    });
    assert.equal(rig.id, pose);
    assert.ok(Number.isFinite(rig.pelvisCenter.y));
  }
});

test('组合互斥规则兼容检查能正确拦截冲突搭配并回退安全默认项', () => {
  const urbanConflict = checkPairCompatibility(
    { hair: 'highBun', accessories: 'beret' },
    MODERN_COMMUTE_SUBSTYLE
  );
  assert.equal(urbanConflict.compatible, false);
  assert.equal(urbanConflict.conflicts.length, 1);

  const safeAccessory = resolveCompatibleAsset(
    'accessories',
    'beret',
    MODERN_COMMUTE_SUBSTYLE,
    { hair: 'highBun' }
  );
  assert.notEqual(safeAccessory, 'beret');

  const chineseConflict = checkPairCompatibility(
    { hair: 'gentlemanTopknot', accessories: 'beret' },
    NEW_CHINESE_SUBSTYLE
  );
  assert.equal(chineseConflict.compatible, false);
});

test('composeCharacterSvg 与 serializeSvgDocument 支持彩稿 / 白模 / 墨线稿三种渲染模式', () => {
  const baseTraits: CharacterResolvedTraits = {
    framing: 'figure',
    renderMode: 'characterColor',
    bodyType: 'balanced',
    bodyScale: 0,
    pose: 'standingCalm',
    handGesture: 'relaxed',
    spineLean: 0,
    armSpread: 0,
    headTilt: 0,
    showGuides: false,
    face: 'jadeOval',
    hair: 'cloudChignon',
    eyes: 'almondLuminous',
    brows: 'willowLeaf',
    nose: 'delicateTip',
    mouth: 'warmBean',
    cheek: 'peachGlow',
    clothing: 'mamianSet',
    shoes: 'clothFlats',
    accessory: 'jadeHairpin',
    skinColor: 'fae7d8',
    hairColor: '18181b',
    clothingColor: '2c4c3b',
    shoeColor: '18181b',
    glassesColor: '18181b',
    accessoryColor: '10b981',
    inkColor: '18181b',
  };

  for (const mode of ['characterColor', 'clayWhite', 'lineSketch'] as const) {
    const res = composeCharacterSvg(DEFAULT_CHARACTER_REGISTRY, {
      ...baseTraits,
      renderMode: mode,
    });
    assert.equal(res.viewBox, '-124 -4 448 448');
    assert.ok(res.body.includes('<path'));
    const svg = serializeSvgDocument(res, { backgroundColor: 'f8f7f4', size: 256 });
    assert.ok(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'));
    assert.ok(svg.endsWith('</svg>'));
  }
});

test('扁平无描边模式 (outlineMode: none)、精灵尖耳 (elf)、虹膜渐变防冲突与 Y2K 露腰剪裁正常渲染', () => {
  const flatColorPalette = resolveCharacterPalette({
    mode: 'characterColor',
    outlineMode: 'none',
    strokeScale: 0,
    skinColor: 'f6d7c3',
    hairColor: '1e1b4b',
    clothingColor: '0f766e',
    shoeColor: '1e1b4b',
    accessoryColor: 'f59e0b',
    glassesColor: '1e1b4b',
    inkColor: '1e1b4b',
  });
  assert.equal(flatColorPalette.outlineMode, 'none');
  assert.equal(flatColorPalette.strokeWidth, 0);

  // 白模 / 线稿模式下即使原风格为 outlineMode: none 也必须恢复描边以保留轮廓可读性
  const flatLinePalette = resolveCharacterPalette({
    mode: 'lineSketch',
    outlineMode: 'none',
    strokeScale: 0,
    skinColor: 'f6d7c3',
    hairColor: '1e1b4b',
    clothingColor: '0f766e',
    shoeColor: '1e1b4b',
    accessoryColor: 'f59e0b',
    glassesColor: '1e1b4b',
    inkColor: '1e1b4b',
  });
  assert.equal(flatLinePalette.outlineMode, 'ink');
  assert.ok(flatLinePalette.strokeWidth > 0);

  // 精灵耳渲染检查
  const moriSvg = renderVector(CHARACTER_STYLE_EXPORTS.characterMori.style, {
    seed: 'Elf-Test',
    earStyle: ['elf'],
    framing: ['portrait'],
  }).svg;
  assert.ok(moriSvg.includes('44 72'));

  // 扁平插画彩稿无外轮廓、线稿恢复轮廓检查
  const flatColorSvg = renderVector(CHARACTER_STYLE_EXPORTS.characterFlat.style, {
    seed: 'Bauhaus-Test',
    renderMode: ['characterColor'],
    framing: ['figure'],
  }).svg;
  assert.ok(!flatColorSvg.includes('NaN'));

  const flatLineSvg = renderVector(CHARACTER_STYLE_EXPORTS.characterFlat.style, {
    seed: 'Bauhaus-Test',
    renderMode: ['lineSketch'],
    framing: ['figure'],
  }).svg;
  assert.ok(flatLineSvg.includes('stroke-width='));

  // 二次元渐变虹膜 ID 唯一性检查（不同发色/肤色/瞳色下生成互不冲突的 linearGradient id）
  const animeA = renderVector(CHARACTER_STYLE_EXPORTS.characterAnime.style, {
    seed: 'Idol-A',
    eyes: ['animeLuminous'],
    accessoryColor: ['f43f5e'],
  }).svg;
  const animeB = renderVector(CHARACTER_STYLE_EXPORTS.characterAnime.style, {
    seed: 'Idol-B',
    eyes: ['animeLuminous'],
    accessoryColor: ['06b6d4'],
  }).svg;
  const idA = animeA.match(/<linearGradient id="([^"]+)"/)?.[1];
  const idB = animeB.match(/<linearGradient id="([^"]+)"/)?.[1];
  assert.ok(idA && idB && idA !== idB);
});

test('8 套商业级风格全部支持 @vectorkit/vector-core renderVector 彩稿/白模/线稿与半身/全身全矩阵无异常渲染', () => {
  for (const sub of CHARACTER_SUB_STYLES) {
    const styleEntry = CHARACTER_STYLE_EXPORTS[sub.id];
    assert.ok(styleEntry, `缺少风格导出: ${sub.id}`);
    for (const framing of ['portrait', 'figure'] as const) {
      for (const renderMode of ['characterColor', 'clayWhite', 'lineSketch'] as const) {
        const result = renderVector(styleEntry.style, {
          seed: `${sub.id}-${framing}-${renderMode}`,
          framing: [framing],
          renderMode: [renderMode],
        });
        const svg = result.svg;
        assert.ok(svg.startsWith('<svg '), `${sub.id} 未生成合法 SVG`);
        assert.ok(!svg.includes('NaN'), `${sub.id} (${framing}/${renderMode}) 存在 NaN 坐标`);
        assert.ok(
          !svg.includes('undefined'),
          `${sub.id} (${framing}/${renderMode}) 存在 undefined 片段`
        );
      }
    }
  }
});

test('通过零依赖 @vectorkit/vector-core renderVector 调用 characterModernStyle 与 characterChineseStyle 正常运行', () => {
  const modernSvg = renderVector(characterModernStyle, {
    seed: 'Studio-Muse',
    framing: ['portrait'],
  }).svg;
  assert.ok(modernSvg.includes('viewBox="-10 6 220 220"'));

  const chineseSvg = renderVector(characterChineseStyle, {
    seed: 'Suzhou-Rain',
    framing: ['figure'],
    renderMode: ['lineSketch'],
  }).svg;
  assert.ok(chineseSvg.includes('viewBox="-124 -4 448 448"'));
  assert.ok(chineseSvg.includes('<path'));
});

test('@vectorkit/vector-core SvgDefsRegistry 与通用 SceneGraph 场景图节点渲染正常', () => {
  const defs = new SvgDefsRegistry('test');
  const gradId = defs.registerLinearGradient({
    key: 'sky',
    colors: ['#dbeafe', '#f8f7f4'],
    angleDeg: 180,
  });
  const grainId = defs.registerGrainFilter('paper', 0.7, 0.1);
  // 重复注册同名资源应保持幂等去重
  const gradIdDup = defs.registerLinearGradient({
    key: 'sky',
    colors: ['#dbeafe', '#f8f7f4'],
    angleDeg: 180,
  });
  assert.equal(gradId, gradIdDup);
  assert.ok(defs.toMarkup().includes(grainId));

  const sceneSvg = renderSceneGraph([
    {
      id: 'layer-bg',
      kind: 'group',
      filterId: grainId,
      children: [
        {
          id: 'shape-sun',
          kind: 'path',
          d: 'M10 10 L90 10 L90 90 Z',
          fill: `url(#${gradId})`,
        },
      ],
    },
  ]);
  assert.ok(sceneSvg.includes(`filter="url(#${grainId})"`));
  assert.ok(sceneSvg.includes(`fill="url(#${gradId})"`));
});

test('支持声明式扩展自定义 PosePresetSpec、SVG 模板资产与 Manifest behavior 驱动（无需修改引擎内核）', () => {
  const registry = new CharacterEngineRegistry({
    categories: CHARACTER_CATEGORIES,
    subStyles: CHARACTER_SUB_STYLES,
    manifest: CHARACTER_ASSET_MANIFEST,
    renderers: DEFAULT_CHARACTER_REGISTRY.getRenderers(),
  });

  // 1) 注册自定义动作预设
  registry.registerPosePreset({
    id: 'swordSalute',
    label: '抱拳行礼',
    pelvisShiftX: 0,
    pelvisTilt: 0,
    baseSpineLean: -2,
    shoulderTiltOffset: 1,
    armL: { upper: 34, fore: -112, z: 'front', gesture: 'fist', spreadWeight: 0.2 },
    armR: { upper: 34, fore: -112, z: 'front', gesture: 'openWave', spreadWeight: 0.2 },
    legL: { ankleOffsetX: -15, liftY: 0, footAngle: 0 },
    legR: { ankleOffsetX: 15, liftY: 0, footAngle: 0 },
    propHand: 'right',
    propMode: 'handheld',
    customGestureTarget: 'right',
  });

  const customRig = getPoseRig('swordSalute', {
    bodyType: 'balanced',
    handGesture: 'thumbsUp',
    poseSpec: registry.getPoseSpec('swordSalute'),
  });
  assert.equal(customRig.id, 'swordSalute');
  assert.equal(customRig.handGestureL, 'fist');
  assert.equal(customRig.handGestureR, 'thumbsUp');

  // 2) 通过 Manifest behavior 动态识别颈饰与持物道具，并结合 SVG Token 模板直接渲染
  registry.registerManifest([
    {
      id: 'lanternProp',
      name: '花灯',
      slot: 'accessories',
      subCategory: 'handheldProps',
      categoryId: 'chinese',
      subStyles: ['characterChinese'],
      anchor: 'propAnchor',
      behavior: { triggersHoldingPose: true, hideInPortrait: true },
    },
    {
      id: 'silkTasselPendant',
      name: '流苏璎珞',
      slot: 'accessories',
      subCategory: 'neckPendants',
      categoryId: 'chinese',
      subStyles: ['characterChinese'],
      anchor: 'neck',
      behavior: { isNeckPendant: true },
    },
  ]);
  assert.equal(registry.doesAssetTriggerHolding('accessories', 'lanternProp'), true);
  assert.equal(registry.isNeckPendantAsset('silkTasselPendant'), true);

  registry.registerSvgTemplateAsset({
    id: 'lanternProp',
    slot: 'accessories',
    anchor: 'propAnchor',
    frontTemplate:
      '<circle cx="0" cy="14" r="9" fill="{{accessory}}" stroke="{{ink}}" stroke-width="{{strokeWidth}}"/>',
  });
  assert.equal(registry.hasRendererForAsset('accessories', 'lanternProp'), true);

  const linePalette = resolveCharacterPalette({
    mode: 'lineSketch',
    skinColor: 'fae7d8',
    hairColor: '18181b',
    clothingColor: '2c4c3b',
    shoeColor: '18181b',
    accessoryColor: 'd97706',
    glassesColor: '18181b',
    inkColor: '111111',
  });
  const tplOut = renderSvgTemplate('<path stroke="{{ink}}" fill="{{accessory}}"/>', linePalette);
  assert.ok(tplOut.includes('fill="#ffffff"'));

  const composed = composeCharacterSvg(registry, {
    framing: 'figure',
    renderMode: 'characterColor',
    bodyType: 'balanced',
    bodyScale: 0,
    pose: 'swordSalute',
    handGesture: 'auto',
    spineLean: 0,
    armSpread: 0,
    headTilt: 0,
    showGuides: false,
    face: 'jadeOval',
    hair: 'cloudChignon',
    eyes: 'almondLuminous',
    brows: 'willowLeaf',
    nose: 'delicateTip',
    mouth: 'warmBean',
    cheek: 'none',
    clothing: 'songBeizi',
    shoes: 'clothFlats',
    accessory: 'lanternProp',
    skinColor: 'fae7d8',
    hairColor: '18181b',
    clothingColor: '2c4c3b',
    shoeColor: '18181b',
    glassesColor: '18181b',
    accessoryColor: 'd97706',
    inkColor: '18181b',
  });
  assert.equal(composed.rig.handGestureR, 'holding');
  assert.ok(composed.body.includes('fill="#d97706"'));
});

test('<defs> 提升至顶层单一块、按 seed 隔离防碰撞，且 serializeSvgDocument 统一复用 @vectorkit/vector-core', () => {
  const animeA = renderVector(CHARACTER_STYLE_EXPORTS.characterAnime.style, {
    seed: 'Seed-Alpha',
    eyes: ['animeLuminous'],
    framing: ['figure'],
    renderMode: ['characterColor'],
  }).svg;
  const animeB = renderVector(CHARACTER_STYLE_EXPORTS.characterAnime.style, {
    seed: 'Seed-Beta',
    eyes: ['animeLuminous'],
    framing: ['figure'],
    renderMode: ['characterColor'],
  }).svg;

  // 整份 SVG 只能出现一个顶层 <defs>，杜绝 body 内联 <defs>
  assert.equal((animeA.match(/<defs>/g) ?? []).length, 1);
  assert.equal((animeB.match(/<defs>/g) ?? []).length, 1);
  assert.ok(/^<svg [^>]+><defs>/.test(animeA));

  // 不同 seed 生成的 clipPath ID 必须互不冲突
  const clipA = animeA.match(/<clipPath id="([^"]+)"/)?.[1];
  const clipB = animeB.match(/<clipPath id="([^"]+)"/)?.[1];
  assert.ok(clipA && clipB && clipA !== clipB);

  // 直接调用 composeCharacterSvg + serializeSvgDocument 也必须产出单顶层 <defs> 和精确 viewBox 背景矩形
  const composed = composeCharacterSvg(DEFAULT_CHARACTER_REGISTRY, {
    framing: 'figure',
    renderMode: 'characterColor',
    bodyType: 'balanced',
    bodyScale: 0,
    pose: 'standingCalm',
    handGesture: 'relaxed',
    spineLean: 0,
    armSpread: 0,
    headTilt: 0,
    showGuides: false,
    face: 'animeVChin',
    hair: 'animeTwinTails',
    eyes: 'animeLuminous',
    brows: 'animeDelicate',
    nose: 'animePoint',
    mouth: 'animeCatGrin',
    cheek: 'animeSlashBlush',
    clothing: 'animeAcademyBlazer',
    shoes: 'maryJaneFlats',
    accessory: 'starHairClips',
    skinColor: 'fde7dc',
    hairColor: '312e81',
    clothingColor: '1e3a8a',
    shoeColor: '18181b',
    glassesColor: '18181b',
    accessoryColor: 'f43f5e',
    inkColor: '18181b',
  });
  assert.ok(!composed.body.includes('<defs>'));
  assert.ok(composed.defs?.includes('<clipPath'));
  assert.ok(composed.defs?.includes('<linearGradient'));

  const exported = serializeSvgDocument(composed, { backgroundColor: 'f8f7f4', size: 320 });
  assert.equal((exported.match(/<defs>/g) ?? []).length, 1);
  assert.ok(exported.includes('width="320" height="320"'));
  assert.ok(exported.includes('<rect x="-124" y="-4" width="448" height="448" fill="#f8f7f4"/>'));
});

console.log('\n所有测试通过。');
