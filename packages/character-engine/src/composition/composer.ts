import type { Style, StyleMeta, StyleSchema } from '@dicebear/core';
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
  AccessoryStyleId,
  BodyBuildId,
  CharacterAvatarOptions,
  CharacterFramingId,
  CharacterResolvedTraits,
  EarStyleId,
  EngineRenderResult,
  HandGestureId,
  PoseId,
  RenderMode,
  SubStyleConfig,
} from '../types';

const FRAMING_OPTIONS: CharacterFramingId[] = ['figure', 'portrait'];
const RENDER_MODES: RenderMode[] = ['characterColor', 'clayWhite', 'lineSketch'];
const EAR_STYLES: EarStyleId[] = ['human', 'elf'];

/**
 * 纯函数合成角色 SVG 骨架、五官、服饰与道具图层
 * 注：不依赖任何 React 或 DOM，可直接用于浏览器、Node 服务端或批处理脚本。
 */
export function composeCharacterSvg(
  registry: CharacterEngineRegistry,
  resolved: CharacterResolvedTraits
): EngineRenderResult {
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

  // 优先由 Manifest behavior 元数据判定持物状态，消除引擎内部特定道具 ID 硬编码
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
    directMap: Record<string, ((p: typeof palette) => string) | undefined>,
    fallbackFirst: boolean
  ): string => {
    const fn = directMap[id];
    if (fn) return fn(palette);
    const tpl = registry.getSvgTemplateSpec(slot, id);
    if (tpl) return renderTemplateAssetLayers(tpl, palette, rig).front;
    if (fallbackFirst) {
      const first = Object.values(directMap)[0];
      return first ? first(palette) : '';
    }
    return '';
  };

  // 发型（支持 TS 双层渲染函数与声明式 SVG 模板双轨接入）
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
    ? renderGarmentFromBlueprint(garmentBuilder, rig, palette, false)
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

/**
 * 基于二级风格配置与全局素材注册表构造标准 DiceBear Style 契约对象 { meta, schema, create }
 */
export function createCharacterStyleFromSubStyle(params: {
  subStyle: SubStyleConfig;
  registry: CharacterEngineRegistry;
  titleOverride?: string;
  defaultFramingOverride?: CharacterFramingId;
  defaultRenderModesOverride?: RenderMode[];
  defaultShowGuidesOverride?: boolean;
}): Style<CharacterAvatarOptions> {
  const { subStyle, registry } = params;
  const rules = subStyle.visualRules;
  const compat = subStyle.compatibility;
  const pal = subStyle.palette;

  const defaultFraming = params.defaultFramingOverride ?? rules.defaultFraming;
  const defaultRenderModes =
    params.defaultRenderModesOverride ?? rules.defaultRenderModes;

  const meta: StyleMeta = {
    title: params.titleOverride ?? subStyle.englishName,
    creator: 'DiceBear Atelier',
    homepage: 'https://www.dicebear.com',
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT',
    },
  };

  const schema: StyleSchema = {
    $schema: 'http://json-schema.org/draft-07/schema#',
    properties: {
      framing: {
        type: 'array',
        items: { type: 'string', enum: FRAMING_OPTIONS },
        default: [defaultFraming],
      },
      renderMode: {
        type: 'array',
        items: { type: 'string', enum: RENDER_MODES },
        default: defaultRenderModes,
      },
      bodyType: {
        type: 'array',
        items: { type: 'string', enum: rules.bodyTypes },
        default: rules.bodyTypes,
      },
      bodyScale: {
        type: 'integer',
        minimum: -15,
        maximum: 15,
        default: 0,
      },
      pose: {
        type: 'array',
        items: { type: 'string', enum: rules.poses },
        default: rules.poses,
      },
      handGesture: {
        type: 'array',
        items: { type: 'string', enum: rules.handGestures },
        default: ['auto'],
      },
      armSpread: {
        type: 'integer',
        minimum: -15,
        maximum: 25,
        default: 0,
      },
      spineLean: {
        type: 'integer',
        minimum: -12,
        maximum: 12,
        default: 0,
      },
      earStyle: {
        type: 'array',
        items: { type: 'string', enum: EAR_STYLES },
        default: [rules.earStyle ?? 'human'],
      },
      face: {
        type: 'array',
        items: { type: 'string', enum: compat.faces },
        default: compat.faces,
      },
      hair: {
        type: 'array',
        items: { type: 'string', enum: compat.hairs },
        default: compat.hairs,
      },
      eyes: {
        type: 'array',
        items: { type: 'string', enum: compat.eyes },
        default: compat.eyes,
      },
      brows: {
        type: 'array',
        items: { type: 'string', enum: compat.brows },
        default: compat.brows,
      },
      nose: {
        type: 'array',
        items: { type: 'string', enum: compat.noses },
        default: compat.noses,
      },
      mouth: {
        type: 'array',
        items: { type: 'string', enum: compat.mouths },
        default: compat.mouths,
      },
      cheek: {
        type: 'array',
        items: { type: 'string', enum: compat.cheeks },
        default: compat.cheeks,
      },
      clothing: {
        type: 'array',
        items: { type: 'string', enum: compat.clothings },
        default: compat.clothings,
      },
      shoes: {
        type: 'array',
        items: { type: 'string', enum: compat.shoes },
        default: compat.shoes,
      },
      accessories: {
        type: 'array',
        items: { type: 'string', enum: compat.accessories },
        default: compat.accessories,
      },
      accessoriesProbability: {
        type: 'integer',
        minimum: 0,
        maximum: 100,
        default: 65,
      },
      headTilt: {
        type: 'integer',
        minimum: -15,
        maximum: 15,
        default: 0,
      },
      showGuides: {
        type: 'boolean',
        default: params.defaultShowGuidesOverride ?? rules.defaultShowGuides,
      },
      skinColor: {
        type: 'array',
        items: { type: 'string', pattern: '^(transparent|[a-fA-F0-9]{6})$' },
        default: pal.skinColors,
      },
      hairColor: {
        type: 'array',
        items: { type: 'string', pattern: '^(transparent|[a-fA-F0-9]{6})$' },
        default: pal.hairColors,
      },
      clothingColor: {
        type: 'array',
        items: { type: 'string', pattern: '^(transparent|[a-fA-F0-9]{6})$' },
        default: pal.clothingColors,
      },
      shoeColor: {
        type: 'array',
        items: { type: 'string', pattern: '^(transparent|[a-fA-F0-9]{6})$' },
        default: pal.shoeColors,
      },
      glassesColor: {
        type: 'array',
        items: { type: 'string', pattern: '^(transparent|[a-fA-F0-9]{6})$' },
        default: pal.glassesColors,
      },
      accessoryColor: {
        type: 'array',
        items: { type: 'string', pattern: '^(transparent|[a-fA-F0-9]{6})$' },
        default: pal.accessoryColors,
      },
      inkColor: {
        type: 'array',
        items: { type: 'string', pattern: '^(transparent|[a-fA-F0-9]{6})$' },
        default: pal.inkColors,
      },
    },
  };

  return {
    meta,
    schema,
    create: ({ prng, options }) => {
      const framing: CharacterFramingId =
        Array.isArray(options.framing) && options.framing[0]
          ? options.framing[0]
          : defaultFraming;
      const renderMode = prng.pick(
        options.renderMode ?? defaultRenderModes,
        defaultRenderModes[0]
      );
      const bodyType = prng.pick<BodyBuildId>(
        options.bodyType ?? rules.bodyTypes,
        rules.bodyTypes[0]
      );
      const bodyScale =
        typeof options.bodyScale === 'number' ? options.bodyScale : 0;
      const pose: PoseId = prng.pick(options.pose ?? rules.poses, rules.poses[0]);
      const handGesture: HandGestureId = prng.pick<HandGestureId>(
        options.handGesture ?? ['auto'],
        'auto'
      );

      const showAcc = prng.bool(options.accessoriesProbability ?? 65);
      const accessory: AccessoryStyleId = showAcc
        ? prng.pick(
            options.accessories ?? compat.accessories,
            compat.accessories[0]
          )
        : 'none';

      const earStyle: EarStyleId = prng.pick<EarStyleId>(
        options.earStyle ?? [rules.earStyle ?? 'human'],
        rules.earStyle ?? 'human'
      );

      const result = composeCharacterSvg(registry, {
        framing,
        renderMode,
        outlineMode: rules.outlineMode,
        strokeScale: rules.strokeScale,
        earStyle,
        bodyType,
        bodyScale,
        pose,
        handGesture,
        spineLean: typeof options.spineLean === 'number' ? options.spineLean : 0,
        armSpread: typeof options.armSpread === 'number' ? options.armSpread : 0,
        headTilt: typeof options.headTilt === 'number' ? options.headTilt : 0,
        showGuides:
          typeof options.showGuides === 'boolean'
            ? options.showGuides
            : params.defaultShowGuidesOverride ?? rules.defaultShowGuides,
        face: prng.pick(options.face ?? compat.faces, compat.faces[0]),
        hair: prng.pick(options.hair ?? compat.hairs, compat.hairs[0]),
        eyes: prng.pick(options.eyes ?? compat.eyes, compat.eyes[0]),
        brows: prng.pick(options.brows ?? compat.brows, compat.brows[0]),
        nose: prng.pick(options.nose ?? compat.noses, compat.noses[0]),
        mouth: prng.pick(options.mouth ?? compat.mouths, compat.mouths[0]),
        cheek: prng.pick(options.cheek ?? compat.cheeks, compat.cheeks[0]),
        clothing: prng.pick(
          options.clothing ?? compat.clothings,
          compat.clothings[0]
        ),
        shoes: prng.pick(options.shoes ?? compat.shoes, compat.shoes[0]),
        accessory,
        skinColor: prng.pick(
          options.skinColor ?? pal.skinColors,
          pal.skinColors[0]
        ),
        hairColor: prng.pick(
          options.hairColor ?? pal.hairColors,
          pal.hairColors[0]
        ),
        clothingColor: prng.pick(
          options.clothingColor ?? pal.clothingColors,
          pal.clothingColors[0]
        ),
        shoeColor: prng.pick(
          options.shoeColor ?? pal.shoeColors,
          pal.shoeColors[0]
        ),
        glassesColor: prng.pick(
          options.glassesColor ?? pal.glassesColors,
          pal.glassesColors[0]
        ),
        accessoryColor: prng.pick(
          options.accessoryColor ?? pal.accessoryColors,
          pal.accessoryColors[0]
        ),
        inkColor: prng.pick(options.inkColor ?? pal.inkColors, pal.inkColors[0]),
      });

      return {
        attributes: {
          viewBox: result.viewBox,
          fill: 'none',
        },
        body: result.body,
        extra: () => result.extra,
      };
    },
  };
}
