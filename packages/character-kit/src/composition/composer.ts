import { SvgDefsRegistry, createScopedIdPrefix } from '@vectorkit/vector-core';
import { resolveCharacterPalette } from '../core/paletteResolver';
import {
  resolveCharacterCamera,
  UNIFIED_CHARACTER_HEAD_SCALE,
} from '../geometry/camera';
import { renderPropGripOverlay } from '../pose/hands';
import {
  getPoseRig,
  renderLegsSkin,
  renderSkeletonGuides,
} from '../pose/kinematics';
import type { CharacterEngineRegistry } from '../registry/assetRegistry';
import { renderGarmentFromBlueprint } from '../rendering/garmentRenderer';
import { renderTemplateAssetLayers } from '../rendering/templateRenderer';
import type {
  CharacterResolvedTraits,
  EarStyleId,
  EngineRenderResult,
} from '../types';

/**
 * 纯函数合成角色 SVG 骨架、五官、服饰与道具图层
 * 架构边界：
 * - 不依赖任何 React、DOM 或第三方头像库（@dicebear/core）；
 * - 可直接用于浏览器、Node 服务端或批量生成脚本。
 */
export function composeCharacterSvg(
  registry: CharacterEngineRegistry,
  resolved: CharacterResolvedTraits,
  externalDefs?: SvgDefsRegistry
): EngineRenderResult {
  // 若外层运行时未传入 defs 注册表（如直接单测或服务端独立调用），则基于关键特征派生隔离前缀
  const localDefs = externalDefs
    ? undefined
    : new SvgDefsRegistry(
        createScopedIdPrefix(
          'ch',
          `${resolved.pose}:${resolved.bodyType}:${resolved.clothing}:${resolved.clothingColor}`
        )
      );
  const activeDefs = externalDefs ?? localDefs!;

  const renderers = registry.getRenderers();
  const palette = resolveCharacterPalette({
    mode: resolved.renderMode,
    outlineMode: resolved.outlineMode,
    strokeScale: resolved.strokeScale,
    skinColor: resolved.skinColor,
    hairColor: resolved.hairColor,
    clothingColor: resolved.clothingColor,
    shoeColor: resolved.shoeColor,
    glassesColor: resolved.glassesColor,
    accessoryColor: resolved.accessoryColor,
    inkColor: resolved.inkColor,
  });

  // 由 Manifest behavior 元数据判定持物状态，消除引擎内部特定道具 ID 硬编码
  const hasHandheldProp = registry.doesAssetTriggerHolding(
    'accessories',
    resolved.accessory
  );
  const poseSpec = registry.getPoseSpec(resolved.pose);
  const rig = getPoseRig(resolved.pose, {
    bodyType: resolved.bodyType,
    bodyScale: resolved.bodyScale,
    spineLean: resolved.spineLean,
    headTilt: resolved.headTilt,
    armSpread: resolved.armSpread,
    handGesture: resolved.handGesture,
    hasHandheldProp,
    poseSpec,
  });

  const headTransform = `translate(${rig.headOffset.x.toFixed(1)}, ${rig.headOffset.y.toFixed(1)}) rotate(${rig.headRotation.toFixed(1)} 100 121) translate(100, 122) scale(${UNIFIED_CHARACTER_HEAD_SCALE}) translate(-100, -122)`;

  const resolveSimpleLayer = (
    slot: 'face' | 'cheek' | 'brows' | 'eyes' | 'nose' | 'mouth',
    id: string,
    directMap: Record<
      string,
      ((p: typeof palette, defs?: SvgDefsRegistry) => string) | undefined
    >,
    fallbackFirst: boolean
  ): string => {
    const fn = directMap[id];
    if (fn) return fn(palette, activeDefs);
    const tpl = registry.getSvgTemplateSpec(slot, id);
    if (tpl) return renderTemplateAssetLayers(tpl, palette, rig).front;
    if (fallbackFirst) {
      const first = Object.values(directMap)[0];
      return first ? first(palette, activeDefs) : '';
    }
    return '';
  };

  // 发型：支持 TS 双层渲染函数与声明式 SVG 模板双轨接入
  const hairTpl = !renderers.hairs[resolved.hair]
    ? registry.getSvgTemplateSpec('hair', resolved.hair)
    : undefined;
  const hairLayers = hairTpl
    ? renderTemplateAssetLayers(hairTpl, palette, rig)
    : (() => {
        const hairRenderer =
          renderers.hairs[resolved.hair] ?? Object.values(renderers.hairs)[0];
        return {
          back: hairRenderer?.renderBack ? hairRenderer.renderBack(palette) : '',
          front: hairRenderer ? hairRenderer.renderFront(palette) : '',
        };
      })();

  const faceSvg = resolveSimpleLayer('face', resolved.face, renderers.faces, true);
  const cheekSvg = resolveSimpleLayer('cheek', resolved.cheek, renderers.cheeks, false);
  const browSvg = resolveSimpleLayer('brows', resolved.brows, renderers.brows, true);
  const eyeSvg = resolveSimpleLayer('eyes', resolved.eyes, renderers.eyes, true);
  const noseSvg = resolveSimpleLayer('nose', resolved.nose, renderers.noses, true);
  const mouthSvg = resolveSimpleLayer('mouth', resolved.mouth, renderers.mouths, true);

  const garmentBuilder =
    renderers.clothings[resolved.clothing] ??
    Object.values(renderers.clothings)[0];

  const hairOrnament = renderers.hairOrnaments[resolved.accessory];
  const headwearOrGlasses = renderers.headwearAndGlasses[resolved.accessory];
  const bodyAccessory = renderers.bodyAccessories[resolved.accessory];
  const accessoryTpl =
    !hairOrnament && !headwearOrGlasses && !bodyAccessory
      ? registry.getSvgTemplateSpec('accessories', resolved.accessory)
      : undefined;

  let headAccBack = hairOrnament?.renderBack ? hairOrnament.renderBack(palette) : '';
  let headAccFront = hairOrnament
    ? hairOrnament.renderFront
      ? hairOrnament.renderFront(palette)
      : ''
    : headwearOrGlasses
    ? headwearOrGlasses(palette)
    : '';
  let bodyAccSvg = bodyAccessory ? bodyAccessory(rig, palette) : '';

  if (accessoryTpl) {
    const renderedTpl = renderTemplateAssetLayers(accessoryTpl, palette, rig);
    const isHeadAnchor =
      accessoryTpl.anchor === 'head' ||
      accessoryTpl.anchor === 'face' ||
      accessoryTpl.anchor === 'crown' ||
      accessoryTpl.anchor === 'ears';
    if (isHeadAnchor) {
      headAccBack = renderedTpl.back;
      headAccFront = renderedTpl.front;
    } else {
      bodyAccSvg = `${renderedTpl.back}${renderedTpl.front}`;
    }
  }

  const shoeTpl =
    !renderers.shoes[resolved.shoes]
      ? registry.getSvgTemplateSpec('shoes', resolved.shoes)
      : undefined;
  const shoesSvg = shoeTpl
    ? renderTemplateAssetLayers(shoeTpl, palette, rig).front
    : renderers.shoesPositioner
    ? renderers.shoesPositioner(resolved.shoes, rig, palette)
    : '';

  const clothingSvg = garmentBuilder
    ? renderGarmentFromBlueprint(garmentBuilder, rig, palette, false, activeDefs)
    : '';

  const hairBackLayer = `
    <g transform="${headTransform}">
      ${hairLayers.back}
    </g>
  `;

  const earStyle: EarStyleId = resolved.earStyle ?? 'human';

  const headGroup = `
    <g transform="${headTransform}">
      ${headAccBack}
      ${renderers.ears(palette, earStyle)}
      ${faceSvg}
      ${cheekSvg}
      ${browSvg}
      ${eyeSvg}
      ${noseSvg}
      ${mouthSvg}
      ${hairLayers.front}
      ${headAccFront}
    </g>
  `;

  const body = `
    ${hairBackLayer}
    ${renderLegsSkin(rig, palette)}
    ${shoesSvg}
    ${renderers.neck(palette, rig.neckTop, rig.neckBase, rig.metrics.neckScale * UNIFIED_CHARACTER_HEAD_SCALE)}
    ${clothingSvg}
    ${bodyAccSvg}
    ${hasHandheldProp ? renderPropGripOverlay(rig, palette) : ''}
    ${headGroup}
    ${resolved.showGuides ? renderSkeletonGuides(rig, true) : ''}
  `;

  const camera = resolveCharacterCamera(resolved.framing);

  return {
    viewBox: camera.viewBox,
    body,
    defs: localDefs && localDefs.hasEntries() ? localDefs.toMarkup() : undefined,
    rig,
    palette,
    extra: {
      framing: resolved.framing,
      renderMode: resolved.renderMode,
      earStyle,
      bodyType: resolved.bodyType,
      bodyScale: String(resolved.bodyScale),
      pose: resolved.pose,
      handGesture: resolved.handGesture,
      face: resolved.face,
      hair: resolved.hair,
      eyes: resolved.eyes,
      brows: resolved.brows,
      nose: resolved.nose,
      mouth: resolved.mouth,
      cheek: resolved.cheek,
      clothing: resolved.clothing,
      shoes: resolved.shoes,
      accessories: resolved.accessory,
      skinColor: resolved.skinColor,
      hairColor: resolved.hairColor,
      clothingColor: resolved.clothingColor,
      shoeColor: resolved.shoeColor,
      glassesColor: resolved.glassesColor,
      accessoryColor: resolved.accessoryColor,
      inkColor: resolved.inkColor,
      headTilt: String(resolved.headTilt),
      spineLean: String(resolved.spineLean),
      armSpread: String(resolved.armSpread),
    },
  };
}
