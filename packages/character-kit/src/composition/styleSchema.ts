import type { VectorSchema } from '@vectorkit/vector-core';
import type {
  CharacterFramingId,
  EarStyleId,
  RenderMode,
  SubStyleConfig,
} from '../types';

const FRAMING_OPTIONS: CharacterFramingId[] = ['figure', 'portrait'];
const RENDER_MODES: RenderMode[] = ['characterColor', 'clayWhite', 'lineSketch'];
const EAR_STYLES: EarStyleId[] = ['human', 'elf'];
const HEX_COLOR_PATTERN = '^(transparent|[a-fA-F0-9]{6})$';

/**
 * 根据二级子风格配置构造通用 VectorSchema 参数描述
 * 职责边界：仅负责声明参数结构与默认值，不包含渲染逻辑。
 */
export function buildCharacterVectorSchema(params: {
  subStyle: SubStyleConfig;
  defaultFraming: CharacterFramingId;
  defaultRenderModes: RenderMode[];
  defaultShowGuides: boolean;
}): VectorSchema {
  const { subStyle, defaultFraming, defaultRenderModes, defaultShowGuides } = params;
  const rules = subStyle.visualRules;
  const compat = subStyle.compatibility;
  const pal = subStyle.palette;

  return {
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
        default: defaultShowGuides,
      },
      skinColor: {
        type: 'array',
        items: { type: 'string', pattern: HEX_COLOR_PATTERN },
        default: pal.skinColors,
      },
      hairColor: {
        type: 'array',
        items: { type: 'string', pattern: HEX_COLOR_PATTERN },
        default: pal.hairColors,
      },
      clothingColor: {
        type: 'array',
        items: { type: 'string', pattern: HEX_COLOR_PATTERN },
        default: pal.clothingColors,
      },
      shoeColor: {
        type: 'array',
        items: { type: 'string', pattern: HEX_COLOR_PATTERN },
        default: pal.shoeColors,
      },
      glassesColor: {
        type: 'array',
        items: { type: 'string', pattern: HEX_COLOR_PATTERN },
        default: pal.glassesColors,
      },
      accessoryColor: {
        type: 'array',
        items: { type: 'string', pattern: HEX_COLOR_PATTERN },
        default: pal.accessoryColors,
      },
      inkColor: {
        type: 'array',
        items: { type: 'string', pattern: HEX_COLOR_PATTERN },
        default: pal.inkColors,
      },
    },
  };
}
