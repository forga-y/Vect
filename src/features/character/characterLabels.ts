import {
  listRegisteredPosePresets,
  type BodyBuildId,
  type CharacterProfileId,
  type EarStyleId,
  type HandGestureId,
  type PoseId,
  type RenderMode,
} from '@vectorkit/character-kit';
import {
  CHARACTER_GENRE_LIST,
  CHARACTER_SUB_STYLE_MAP,
  CHARACTER_SUB_STYLES,
  getAssetLabelMap,
} from '@vectorkit/style-characters';
import type { CanonicalCharacterStyleId, CharacterStyleId } from '../../types/avatar';

/**
 * 底层资产中文标签映射：直接由 `@vectorkit/style-characters` 的 Manifest 单一数据源派生，
 * 新增发型/服饰/五官/配饰只需在 assets.manifest.json 中登记即可自动生效。
 */
export const FACE_LABELS: Record<string, string> = getAssetLabelMap('face');
export const EAR_STYLE_LABELS: Record<EarStyleId, string> = {
  human: '标准人耳',
  elf: '精灵尖耳',
};
export const CHEEK_LABELS: Record<string, string> = getAssetLabelMap('cheek');
export const EYE_LABELS: Record<string, string> = getAssetLabelMap('eyes');
export const BROW_LABELS: Record<string, string> = getAssetLabelMap('brows');
export const NOSE_LABELS: Record<string, string> = getAssetLabelMap('nose');
export const MOUTH_LABELS: Record<string, string> = getAssetLabelMap('mouth');
export const HAIR_LABELS: Record<string, string> = getAssetLabelMap('hair');
export const CLOTHING_LABELS: Record<string, string> = getAssetLabelMap('clothing');
export const SHOE_LABELS: Record<string, string> = getAssetLabelMap('shoes');
export const ACCESSORY_LABELS: Record<string, string> = {
  none: '无配饰',
  ...getAssetLabelMap('accessories'),
};

export const BODY_BUILD_LABELS: Record<BodyBuildId, { label: string; desc: string }> = {
  slender: { label: '清瘦修长', desc: '窄肩收腰比例，适合宋风书生、东方清冷与修身剪裁' },
  hourglass: { label: '温润纤腰', desc: '收束细腰与柔和髋部曲线，适配旗袍与马面袄裙' },
  balanced: { label: '匀称标准', desc: '黄金均衡肩臀宽度，百搭现代与新中式日常服饰' },
  broad: { label: '宽肩挺拔', desc: '舒展宽肩配直筒腰线，凸显长衫与风衣立领气场' },
  relaxed: { label: '丰润松弛', desc: '饱满圆润肩胸围度与宽松肢体，更具松弛亲和感' },
};

const BUILTIN_POSE_LABELS: Record<string, { label: string; desc: string }> = Object.fromEntries(
  listRegisteredPosePresets().map((spec) => [
    spec.id,
    {
      label: spec.label ?? spec.id,
      desc: spec.description ?? '',
    },
  ])
);

export const POSE_LABELS: Record<PoseId, { label: string; desc: string }> = BUILTIN_POSE_LABELS;

export const HAND_GESTURE_LABELS: Record<HandGestureId, string> = {
  auto: '随姿态默认',
  relaxed: '自然舒展',
  openWave: '张开挥手',
  peaceSign: '比耶手势',
  thumbsUp: '竖大拇指',
  pointing: '指尖引导',
  holding: '握持器物',
  fist: '轻握拳头',
};

/**
 * 渲染表现形式元数据（正交作用于任意题材与任意画幅）
 * - 精绘彩稿：完整色彩、肤色与服饰材质填涂
 * - 素白白模：剥离色相干扰，突出体积轮廓与光影层级（雕塑白模参考形态）
 * - 矢量墨线稿：纯净黑白线框底图，适于二次上色、排版描边或结构参考
 */
export const RENDER_FINISH_LABELS: Record<
  RenderMode,
  { label: string; shortLabel: string; desc: string }
> = {
  characterColor: {
    label: '精绘彩稿',
    shortLabel: '彩稿',
    desc: '完整肤色、发色、服饰与材质填充',
  },
  clayWhite: {
    label: '素白白模',
    shortLabel: '白模',
    desc: '去除色相干扰的雕塑灰白体块参考形态',
  },
  lineSketch: {
    label: '矢量墨线稿',
    shortLabel: '线稿',
    desc: '纯净线条结构底稿，适于线描与比例参考',
  },
};

interface ResolvedCharacterRouteConfig {
  canonicalStyleId: CanonicalCharacterStyleId;
  profile: CharacterProfileId;
  defaultFraming: 'portrait' | 'figure';
  defaultMode: RenderMode;
}

/** 仅保留历史已分拆风格 ID 的向后兼容别名，确保旧保存记录与旧链接无损还原 */
const LEGACY_STYLE_ALIAS_MAP: Record<string, ResolvedCharacterRouteConfig> = {
  chineseCharacterPortrait: {
    canonicalStyleId: 'characterChinese',
    profile: 'eastAsian',
    defaultFraming: 'portrait',
    defaultMode: 'characterColor',
  },
  chineseCharacterFigure: {
    canonicalStyleId: 'characterChinese',
    profile: 'eastAsian',
    defaultFraming: 'figure',
    defaultMode: 'characterColor',
  },
  chineseCharacterClaySketch: {
    canonicalStyleId: 'characterChinese',
    profile: 'eastAsian',
    defaultFraming: 'figure',
    defaultMode: 'clayWhite',
  },
  characterPortrait: {
    canonicalStyleId: 'characterModern',
    profile: 'global',
    defaultFraming: 'portrait',
    defaultMode: 'characterColor',
  },
  characterClaySketch: {
    canonicalStyleId: 'characterModern',
    profile: 'global',
    defaultFraming: 'figure',
    defaultMode: 'clayWhite',
  },
  characterFigure: {
    canonicalStyleId: 'characterModern',
    profile: 'global',
    defaultFraming: 'figure',
    defaultMode: 'characterColor',
  },
};

/**
 * 从任意 CharacterStyleId（含动态注册的二级风格或历史别名）反解为规范的「风格优先」配置
 */
export function resolveCharacterConfigFromStyleId(
  styleId: CharacterStyleId
): ResolvedCharacterRouteConfig {
  const directSubStyle = CHARACTER_SUB_STYLE_MAP[styleId];
  if (directSubStyle) {
    return {
      canonicalStyleId: directSubStyle.id,
      profile: directSubStyle.profileId,
      defaultFraming: directSubStyle.visualRules.defaultFraming,
      defaultMode: directSubStyle.visualRules.defaultRenderModes[0] ?? 'characterColor',
    };
  }

  const legacyAlias = LEGACY_STYLE_ALIAS_MAP[styleId];
  if (legacyAlias) {
    return legacyAlias;
  }

  const fallbackSubStyle = CHARACTER_SUB_STYLES[0];
  return {
    canonicalStyleId: fallbackSubStyle.id,
    profile: fallbackSubStyle.profileId,
    defaultFraming: fallbackSubStyle.visualRules.defaultFraming,
    defaultMode: fallbackSubStyle.visualRules.defaultRenderModes[0] ?? 'characterColor',
  };
}

/**
 * 风格优先映射：基于 `@vectorkit/style-characters` 的 CHARACTER_GENRE_LIST 动态查表反推 styleId，
 * 支持无缝扩展第 N 套新画风，无需修改 switch/if 分支。
 */
export function resolveStyleIdFromCharacterConfig(params: {
  profile: CharacterProfileId;
}): CanonicalCharacterStyleId {
  const matched = CHARACTER_GENRE_LIST.find((item) => item.id === params.profile);
  return matched?.styleId ?? CHARACTER_SUB_STYLES[0].id;
}
