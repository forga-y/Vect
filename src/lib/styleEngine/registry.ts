import { DICEBEAR_STYLE_PACKS } from '@vectorkit/adapter-dicebear';
import { BADGE_STYLE_PACKS } from '@vectorkit/style-badges';
import { CHARACTER_STYLE_PACKS } from '@vectorkit/style-characters';
import { DIAGRAM_STYLE_PACKS } from '@vectorkit/style-diagrams';
import { ICON_STYLE_PACKS } from '@vectorkit/style-icons';
import { ILLUSTRATION_STYLE_PACKS } from '@vectorkit/style-illustrations';
import { PATTERN_STYLE_PACKS } from '@vectorkit/style-patterns';
import { PIXEL_STYLE_PACKS } from '@vectorkit/style-pixel';
import { SCENE_STYLE_PACKS } from '@vectorkit/style-scenes';
import { renderVector, type StylePack, type VectorFrameOptions } from '@vectorkit/vector-core';
import type {
  AvatarRenderState,
  CharacterStyleId,
  ParsedStyleSchema,
} from '../../types/avatar';
import { parseVectorSchema } from './schemaParser';
import type {
  StyleRuntimeBundle,
  SvgStyleCodeExportConfig,
  SvgStyleId,
  SvgStylePlugin,
} from './types';

/**
 * 统一 StylePack 加载与注册中心（Single Source of Truth）
 * 架构边界：
 * - 不再为不同来源在 src/ 维护多套硬编码适配器；
 * - 所有风格（自研插画、角色风格、DiceBear 社区风格）统一以 @vectorkit/vector-core 的 StylePack 协议载入；
 * - 未来接入任意外部创作者风格包，只需调用 registerStylePack(pack)。
 */
const PLUGIN_REGISTRY = new Map<SvgStyleId, SvgStylePlugin>();

/** 将标准 StylePack 投影为宿主 UI 插件条目并写入注册表 */
export function registerStylePack(pack: StylePack): void {
  PLUGIN_REGISTRY.set(pack.id, {
    id: pack.id,
    creator: pack.creator,
    capabilities: pack.capabilities,
    packageName: pack.packageName,
    displayName: pack.displayName,
    zhName: pack.zhName,
    source: pack.source,
    sourceLabel: pack.sourceLabel,
    movement: pack.category,
    movementLabel: pack.categoryLabel,
    curatorialNote: pack.description,
    artDirection: pack.artDirection,
    recommendedSeeds: pack.recommendedSeeds,
    featuredBackground: pack.featuredBackground,
    isNeutralVariant: pack.isNeutralVariant,
    pairedStyleId: pack.pairedStyleId,
    isCustomExtension: pack.isCustomExtension,
    deprecatedAlias: pack.deprecatedAlias,
    styleModule: pack.generator,
    codeExport: pack.codeExport,
  });
}

/** 兼容直注 SvgStylePlugin 的旧签名 */
export function registerStylePlugin(plugin: SvgStylePlugin): void {
  PLUGIN_REGISTRY.set(plugin.id, plugin);
}

// 统一加载全部内置与生态 StylePack（零硬编码适配器胶水文件）
const BUILTIN_STYLE_PACKS: StylePack[] = [
  ...ILLUSTRATION_STYLE_PACKS,
  ...CHARACTER_STYLE_PACKS,
  ...ICON_STYLE_PACKS,
  ...PATTERN_STYLE_PACKS,
  ...SCENE_STYLE_PACKS,
  ...BADGE_STYLE_PACKS,
  ...PIXEL_STYLE_PACKS,
  ...DIAGRAM_STYLE_PACKS,
  ...DICEBEAR_STYLE_PACKS,
];

for (const pack of BUILTIN_STYLE_PACKS) {
  registerStylePack(pack);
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

/** 判断风格是否归属于按需启用骨骼角色能力包（character-kit）的风格 */
export function isCharacterEngineStyleId(styleId: SvgStyleId): styleId is CharacterStyleId {
  return PLUGIN_REGISTRY.get(styleId)?.source === 'character-kit';
}

/** 获取面向图形库公开展示的通用 SVG 风格（排除角色工作台专属风格及兼容别名） */
export function getGalleryStylePlugins(): SvgStylePlugin[] {
  return getAllStylePlugins().filter(
    (plugin) => !plugin.deprecatedAlias && plugin.source !== 'character-kit'
  );
}

/** 获取面向图形库的按来源动态分组列表 */
export function getUniversalStudioPlugins(): {
  all: SvgStylePlugin[];
  bySource: Array<{
    source: SvgStylePlugin['source'];
    label: string;
    plugins: SvgStylePlugin[];
  }>;
} {
  const all = getGalleryStylePlugins();
  const grouped = new Map<SvgStylePlugin['source'], { label: string; plugins: SvgStylePlugin[] }>();
  for (const plugin of all) {
    const existing = grouped.get(plugin.source);
    if (existing) {
      existing.plugins.push(plugin);
    } else {
      grouped.set(plugin.source, {
        label: plugin.sourceLabel,
        plugins: [plugin],
      });
    }
  }
  return {
    all,
    bySource: Array.from(grouped.entries()).map(([source, value]) => ({
      source,
      label: value.label,
      plugins: value.plugins,
    })),
  };
}

/** 获取面向角色工作台的规范角色风格列表 */
export function getCharacterEnginePlugins(includeDeprecated = false): SvgStylePlugin[] {
  return getAllStylePlugins().filter(
    (plugin) =>
      plugin.source === 'character-kit' &&
      (includeDeprecated || !plugin.deprecatedAlias)
  );
}

/** 获取面向架构检查的规范风格全集（排除 deprecatedAlias） */
export function getInspectorStylePlugins(): SvgStylePlugin[] {
  return getAllStylePlugins().filter((plugin) => !plugin.deprecatedAlias);
}

/** 规范 8 大矢量品类域（将历史细分类平滑映射至统一门类） */
export type VectorDomainId =
  | 'all'
  | 'character'
  | 'illustration'
  | 'icon'
  | 'pattern'
  | 'scene'
  | 'badge'
  | 'pixel'
  | 'diagram';

export const VECTOR_DOMAIN_META: Array<{
  id: VectorDomainId;
  label: string;
  description: string;
}> = [
  { id: 'all', label: '全部', description: '统一浏览全部 8 大矢量品类与扩展风格包' },
  { id: 'character', label: '角色', description: '参数化骨骼角色与人物头像' },
  { id: 'illustration', label: '插画', description: '高定时装、海报构图、植物静物与手绘插画' },
  { id: 'icon', label: '图标', description: '网格对齐的线性符号与柔和双色图标' },
  { id: 'pattern', label: '底纹', description: '无缝织物铺陈、地形等高线与孔版波纹' },
  { id: 'scene', label: '场景', description: '等距微缩城市、晨暮山脊与背景配图' },
  { id: 'badge', label: '徽章', description: '金石篆刻朱印与古典盾徽纹章' },
  { id: 'pixel', label: '像素', description: '严格整数网格精灵与等距体素浮岛' },
  { id: 'diagram', label: '图表', description: '刻度星盘与正交系统拓扑图形' },
];

export function resolvePluginDomain(plugin: SvgStylePlugin): Exclude<VectorDomainId, 'all'> {
  if (plugin.id === 'topoField') return 'pattern';
  if (plugin.id === 'bauhausPoster') return 'illustration';
  if (
    plugin.movement === 'icon' ||
    plugin.movement === 'pattern' ||
    plugin.movement === 'scene' ||
    plugin.movement === 'badge' ||
    plugin.movement === 'pixel' ||
    plugin.movement === 'diagram' ||
    plugin.movement === 'character' ||
    plugin.movement === 'illustration'
  ) {
    return plugin.movement;
  }
  if (plugin.movement === 'geometric') return 'pattern';
  if (plugin.movement === 'editorial' || plugin.movement === 'doodle') return 'illustration';
  return 'illustration';
}

/** 面向统一「探索」视图的全量规范风格包（自研原生 8 大类优先，其次社区扩展） */
export function getUnifiedExplorePlugins(): SvgStylePlugin[] {
  const rank = (p: SvgStylePlugin) => {
    if (p.source === 'custom-svg') return 0;
    if (p.source === 'character-kit') return 1;
    return 2;
  };
  return getInspectorStylePlugins().sort((a, b) => rank(a) - rank(b));
}

/** 获取运行时渲染包（若未命中则安全回落至默认自研矢量风格） */
export function getStyleRuntimeBundle(styleId: SvgStyleId): StyleRuntimeBundle {
  const fallback =
    PLUGIN_REGISTRY.get('bauhausPoster') ??
    PLUGIN_REGISTRY.get('notionColor') ??
    getAllStylePlugins()[0];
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
  const pkg = plugin?.packageName ?? `@vectorkit/${styleId}`;
  return {
    varName: styleId,
    importPath: pkg,
    installCommand: `# 使用本地 @vectorkit/vector-core 引擎运行 ${pkg}`,
    supportsCollectionImport: plugin?.source === 'dicebear',
  };
}

/** 自动解析指定插件的 VectorSchema */
export function parsePluginSchema(styleId: SvgStyleId): ParsedStyleSchema {
  const { schema } = getStyleRuntimeBundle(styleId);
  return parseVectorSchema(schema);
}

/** 统一矢量渲染入口：基于 @vectorkit/vector-core 的 renderVector 调度任意 StylePack */
export function renderPluginAvatar(
  styleId: SvgStyleId,
  options: Record<string, unknown> & VectorFrameOptions
): {
  svg: string;
  dataUri: string;
  extra: Record<string, unknown>;
} {
  const { style } = getStyleRuntimeBundle(styleId);
  return renderVector(style, options);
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
