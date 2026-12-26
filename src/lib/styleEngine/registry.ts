import { createAvatar, type StyleOptions } from '@dicebear/core';
import type {
  AvatarRenderState,
  BooleanTraitDescriptor,
  CharacterStyleId,
  ColorTraitDescriptor,
  IntegerTraitDescriptor,
  ParsedStyleSchema,
  ProbabilityTraitDescriptor,
  VariantTraitDescriptor,
} from '../../types/avatar';
import { CHARACTER_ENGINE_PLUGINS } from './adapters/characterAdapter';
import { CUSTOM_SVG_PLUGINS } from './adapters/customSvgAdapter';
import { DICEBEAR_ADAPTER_PLUGINS } from './adapters/dicebearAdapter';
import type { StyleRuntimeBundle, SvgStyleCodeExportConfig, SvgStyleId, SvgStylePlugin } from './types';

/**
 * SVG 参数中文字典（用于图形库 Schema 自动解析与属性面板翻译）
 */
const TRAIT_LABEL_MAP: Record<string, string> = {
  base: '基础轮廓',
  body: '身体姿态',
  clothing: '服饰穿搭',
  clothingColor: '服饰色调',
  earrings: '耳饰细节',
  earringsProbability: '耳饰出现概率',
  ears: '耳部造型',
  eyebrows: '眉形神态',
  eyes: '眼部表情',
  eyesColor: '瞳色倾向',
  facialHair: '胡须造型',
  facialHairProbability: '胡须出现概率',
  facialHairColor: '胡须发色',
  face: '面部结构',
  freckles: '雀斑细节',
  frecklesProbability: '雀斑概率',
  glasses: '眼镜配饰',
  glassesProbability: '眼镜出现概率',
  glassesColor: '镜框色调',
  hair: '发型设计',
  hairColor: '发色选集',
  hairAccessories: '发饰点缀',
  hairAccessoriesProbability: '发饰概率',
  hat: '头饰帽子',
  hatProbability: '帽子概率',
  head: '头部结构',
  accessories: '个性配饰',
  accessoriesProbability: '配饰出现概率',
  accessoriesColor: '配饰色彩',
  mouth: '唇部情绪',
  mouthColor: '唇色点缀',
  nose: '鼻部线条',
  skinColor: '肤色基调',
  baseColor: '主基调色',
  backgroundColor: '画布背景色',
  top: '顶部结构',
  topProbability: '顶部配件概率',
  sides: '侧边组件',
  sidesProbability: '侧边组件概率',
  texture: '材质肌理',
  textureProbability: '肌理概率',
  beard: '络腮胡型',
  beardProbability: '胡须概率',
  brows: '眉眼弧度',
  gesture: '手势动作',
  gestureProbability: '手势概率',
  lips: '双唇造型',
  mustache: '八字胡型',
  mustacheProbability: '胡须概率',
  shirt: '上衣款式',
  shirtColor: '上衣配色',
  cheek: '腮红细节',
  cheekProbability: '腮红概率',
  blush: '红晕细节',
  blushProbability: '红晕概率',
  icon: '符号图形',
  shape1: '主几何形',
  shape2: '次几何形',
  shape3: '点缀几何',
  shape1Color: '主图形色',
  shape2Color: '次图形色',
  shape3Color: '点缀图形色',
  ringColor: '环带色彩',
  eyesShadowColor: '眼影色',
  earringColor: '耳饰色彩',
  hatColor: '帽饰色彩',
  hairProbability: '头发出现概率',
  mask: '面具造型',
  maskProbability: '面具概率',
  headContrastColor: '头部对比色',
  inkColor: '线条墨色',
  accessoryColor: '配饰主色',
  renderMode: '渲染表现形式（彩稿/白模/线稿）',
  bodyType: '体态身形比例',
  bodyScale: '身形宽窄微调 (%)',
  pose: '人体骨骼姿态',
  handGesture: '手势表达',
  spineLean: '脊柱倾角 (°)',
  armSpread: '臂展角度 (°)',
  makeup: '面部妆容',
  shoes: '鞋履搭配',
  headTilt: '头部倾角 (°)',
  showGuides: '人体骨骼辅助线',
  eyeColor: '虹膜色彩',
  lipColor: '唇膏色调',
  blushColor: '腮红色调',
  shoeColor: '鞋履主色',
};

function formatTraitLabel(key: string): string {
  if (TRAIT_LABEL_MAP[key]) {
    return TRAIT_LABEL_MAP[key];
  }
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
}

/**
 * 统一 SVG 风格插件注册中心（Single Source of Truth）
 * 聚合来源：
 * - 自研通用 SVG 风格（custom-svg）
 * - DiceBear 开源适配器（dicebear）
 * - 内部参数化角色引擎（character-engine）
 */
const PLUGIN_REGISTRY = new Map<SvgStyleId, SvgStylePlugin>();

/**
 * 动态注册或覆盖风格插件：外部扩展风格包可直接调用此方法挂载，无需修改核心页面代码
 */
export function registerStylePlugin(plugin: SvgStylePlugin): void {
  PLUGIN_REGISTRY.set(plugin.id, plugin);
}

// 初始化内置三大来源插件池
for (const plugin of [
  ...CHARACTER_ENGINE_PLUGINS,
  ...CUSTOM_SVG_PLUGINS,
  ...DICEBEAR_ADAPTER_PLUGINS,
]) {
  registerStylePlugin(plugin);
}

/** 获取全部已注册插件（含隐藏兼容别名） */
export function getAllStylePlugins(): SvgStylePlugin[] {
  return Array.from(PLUGIN_REGISTRY.values());
}

/** 按 ID 查询插件；若不存在则返回 undefined */
export function getStylePlugin(styleId: SvgStyleId): SvgStylePlugin | undefined {
  return PLUGIN_REGISTRY.get(styleId);
}

/** 安全判断 styleId 是否已在注册中心存在 */
export function hasStylePlugin(styleId: SvgStyleId): boolean {
  return PLUGIN_REGISTRY.has(styleId);
}

/** 判断风格是否归属于内部参数化角色引擎 */
export function isCharacterEngineStyleId(styleId: SvgStyleId): styleId is CharacterStyleId {
  return PLUGIN_REGISTRY.get(styleId)?.source === 'character-engine';
}

/**
 * 获取面向图形库公开展示的通用 SVG 风格（含自研扩展与第三方适配，排除角色引擎及兼容别名）
 */
export function getGalleryStylePlugins(): SvgStylePlugin[] {
  return getAllStylePlugins().filter(
    (plugin) => !plugin.deprecatedAlias && plugin.source !== 'character-engine'
  );
}

/**
 * 获取面向图形库的分源分组列表，DiceBear 仅为其中一个可插拔适配源
 */
export function getUniversalStudioPlugins(): {
  all: SvgStylePlugin[];
  customSvg: SvgStylePlugin[];
  dicebear: SvgStylePlugin[];
} {
  const all = getGalleryStylePlugins();
  return {
    all,
    customSvg: all.filter((p) => p.source === 'custom-svg'),
    dicebear: all.filter((p) => p.source === 'dicebear'),
  };
}

/**
 * 获取面向角色引擎的规范角色风格列表（排除 deprecatedAlias，避免彩稿/白模混乱拆分）
 */
export function getCharacterEnginePlugins(includeDeprecated = false): SvgStylePlugin[] {
  return getAllStylePlugins().filter(
    (plugin) =>
      plugin.source === 'character-engine' &&
      (includeDeprecated || !plugin.deprecatedAlias)
  );
}

/** 获取面向架构检查的规范风格全集（排除 deprecatedAlias） */
export function getInspectorStylePlugins(): SvgStylePlugin[] {
  return getAllStylePlugins().filter((plugin) => !plugin.deprecatedAlias);
}

/** 获取运行时渲染包（若未命中则安全回落至默认通用风格） */
export function getStyleRuntimeBundle(styleId: SvgStyleId): StyleRuntimeBundle {
  const fallback = PLUGIN_REGISTRY.get('lorelei') ?? getAllStylePlugins()[0];
  const plugin = PLUGIN_REGISTRY.get(styleId) ?? fallback;
  return {
    id: plugin.id,
    style: plugin.styleModule,
    meta: plugin.styleModule.meta ?? {},
    schema: plugin.styleModule.schema ?? { properties: {} },
  };
}

/** 获取插件的代码导出元信息 */
export function getStyleCodeExportConfig(styleId: SvgStyleId): SvgStyleCodeExportConfig {
  const plugin = PLUGIN_REGISTRY.get(styleId);
  if (plugin?.codeExport) {
    return plugin.codeExport;
  }
  const pkg = plugin?.packageName ?? `@dicebear/${styleId}`;
  return {
    varName: styleId,
    importPath: pkg,
    installCommand: `npm install @dicebear/core ${pkg}`,
    supportsCollectionImport: plugin?.source === 'dicebear',
  };
}

/** 自动解析任意插件声明的 JSON Schema，生成通用控件描述符 */
export function parsePluginSchema(styleId: SvgStyleId): ParsedStyleSchema {
  const { schema } = getStyleRuntimeBundle(styleId);
  const properties = (schema.properties ?? {}) as Record<
    string,
    {
      type?: string;
      items?: {
        type?: string;
        enum?: unknown[];
        pattern?: string;
      };
      default?: unknown;
      minimum?: number;
      maximum?: number;
      enum?: unknown[];
    }
  >;

  const variants: VariantTraitDescriptor[] = [];
  const colors: ColorTraitDescriptor[] = [];
  const probabilities: ProbabilityTraitDescriptor[] = [];
  const integers: IntegerTraitDescriptor[] = [];
  const booleans: BooleanTraitDescriptor[] = [];

  for (const [key, prop] of Object.entries(properties)) {
    if (key === 'backgroundColor' || key === 'backgroundType' || key === 'backgroundRotation') {
      continue;
    }

    if (
      prop.type === 'array' &&
      prop.items?.type === 'string' &&
      Array.isArray(prop.items.enum) &&
      prop.items.enum.length > 1
    ) {
      const options = prop.items.enum.map(String);
      const defaultOptions = Array.isArray(prop.default)
        ? prop.default.map(String)
        : options;
      variants.push({
        key,
        label: formatTraitLabel(key),
        options,
        defaultOptions,
      });
      continue;
    }

    if (
      prop.type === 'array' &&
      prop.items?.type === 'string' &&
      typeof prop.items.pattern === 'string' &&
      prop.items.pattern.includes('a-fA-F0-9')
    ) {
      const presets = Array.isArray(prop.default)
        ? prop.default.map(String).filter((c) => c !== 'transparent')
        : [];
      colors.push({
        key,
        label: formatTraitLabel(key),
        presets,
      });
      continue;
    }

    if (prop.type === 'integer') {
      if (key.toLowerCase().includes('probability')) {
        probabilities.push({
          key,
          label: formatTraitLabel(key),
          defaultValue: typeof prop.default === 'number' ? prop.default : 50,
          min: typeof prop.minimum === 'number' ? prop.minimum : 0,
          max: typeof prop.maximum === 'number' ? prop.maximum : 100,
        });
      } else if (
        key !== 'rotate' &&
        key !== 'scale' &&
        key !== 'radius' &&
        key !== 'translateX' &&
        key !== 'translateY' &&
        key !== 'size'
      ) {
        integers.push({
          key,
          label: formatTraitLabel(key),
          defaultValue: typeof prop.default === 'number' ? prop.default : 0,
          min: typeof prop.minimum === 'number' ? prop.minimum : -15,
          max: typeof prop.maximum === 'number' ? prop.maximum : 15,
        });
      }
      continue;
    }

    if (prop.type === 'boolean' && key !== 'flip' && key !== 'clip' && key !== 'randomizeIds') {
      booleans.push({
        key,
        label: formatTraitLabel(key),
        defaultValue: typeof prop.default === 'boolean' ? prop.default : false,
      });
    }
  }

  let combinations = 1;
  for (const v of variants) {
    combinations *= Math.max(1, v.options.length);
  }
  const totalCombinationsLabel =
    variants.length === 0
      ? '算法确定性生成'
      : combinations > 1_000_000_000
      ? `${(combinations / 1_000_000_000).toFixed(1)}B+ 组合`
      : combinations > 1_000_000
      ? `${(combinations / 1_000_000).toFixed(1)}M+ 组合`
      : combinations > 1_000
      ? `${Math.round(combinations / 1_000)}K+ 组合`
      : `${combinations} 种组合`;

  return {
    variants,
    colors,
    probabilities,
    integers,
    booleans,
    totalCombinationsLabel,
  };
}

/** 统一 SVG 渲染入口：通过注册中心调度插件并输出标准矢量与 Data URI */
export function renderPluginAvatar(
  styleId: SvgStyleId,
  options: StyleOptions<Record<string, unknown>>
): {
  svg: string;
  dataUri: string;
  extra: Record<string, unknown>;
} {
  const { style } = getStyleRuntimeBundle(styleId);
  const cleaned: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(options)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value) && value.length === 0) continue;
    cleaned[key] = value;
  }

  const avatar = createAvatar(style, cleaned as StyleOptions<Record<string, unknown>>);
  const json = avatar.toJson();
  return {
    svg: json.svg,
    dataUri: avatar.toDataUri(),
    extra: json.extra,
  };
}

/** 根据标准化渲染状态对象渲染矢量输出 */
export function renderPluginFromState(state: AvatarRenderState) {
  const { core, traits, styleId } = state;
  return renderPluginAvatar(styleId, {
    seed: core.seed,
    flip: core.flip,
    rotate: core.rotate,
    scale: core.scale,
    radius: core.radius,
    translateX: core.translateX,
    translateY: core.translateY,
    backgroundColor: core.backgroundColor,
    backgroundType: core.backgroundType,
    backgroundRotation: [core.backgroundRotation],
    ...traits,
  });
}
