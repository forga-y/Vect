import type {
  MovementId,
  StyleRuntimeBundle,
  SvgStyleId,
  SvgStylePlugin,
  SvgStyleProviderSource,
} from '../lib/styleEngine/types';

export type {
  MovementId,
  StyleRuntimeBundle,
  SvgStyleId,
  SvgStylePlugin,
  SvgStyleProviderSource,
};

/**
 * 角色引擎规范风格 ID（风格优先 · 8 大商业级流派）
 * 半身特写与全身立绘不再作为独立风格拆分，而是同一角色内的正交相机画幅。
 */
export type BuiltinCanonicalCharacterStyleId =
  | 'characterModern'
  | 'characterChinese'
  | 'characterMori'
  | 'characterJapaneseCasual'
  | 'characterAnime'
  | 'characterY2k'
  | 'characterFlat'
  | 'characterKoreanChic';
export type CanonicalCharacterStyleId = BuiltinCanonicalCharacterStyleId | (string & {});

export type LegacyCharacterStyleId =
  | 'characterPortrait'
  | 'characterFigure'
  | 'chineseCharacterPortrait'
  | 'chineseCharacterFigure'
  | 'characterClaySketch'
  | 'chineseCharacterClaySketch';

export type CharacterStyleId = CanonicalCharacterStyleId | LegacyCharacterStyleId;

/**
 * 通用风格 ID 兼容别名（已开放为 SvgStyleId 字符串联合，不再锁死于 DiceBear 官方枚举）
 */
export type DiceBearStyleId = SvgStyleId;

export const CANONICAL_CHARACTER_STYLE_IDS: readonly CanonicalCharacterStyleId[] = [
  'characterModern',
  'characterChinese',
  'characterMori',
  'characterJapaneseCasual',
  'characterAnime',
  'characterY2k',
  'characterFlat',
  'characterKoreanChic',
] as const;

export const CHARACTER_STYLE_IDS: readonly CharacterStyleId[] = [
  ...CANONICAL_CHARACTER_STYLE_IDS,
  'characterPortrait',
  'characterFigure',
  'chineseCharacterPortrait',
  'chineseCharacterFigure',
  'characterClaySketch',
  'chineseCharacterClaySketch',
] as const;

export function isCharacterStyleId(id: string): id is CharacterStyleId {
  return (CHARACTER_STYLE_IDS as readonly string[]).includes(id);
}

export type CuratedStyleEntry = SvgStylePlugin;

export interface VariantTraitDescriptor {
  key: string;
  label: string;
  options: string[];
  defaultOptions: string[];
}

export interface ColorTraitDescriptor {
  key: string;
  label: string;
  presets: string[];
}

export interface ProbabilityTraitDescriptor {
  key: string;
  label: string;
  defaultValue: number;
  min: number;
  max: number;
}

export interface IntegerTraitDescriptor {
  key: string;
  label: string;
  defaultValue: number;
  min: number;
  max: number;
}

export interface BooleanTraitDescriptor {
  key: string;
  label: string;
  defaultValue: boolean;
}

export interface ParsedStyleSchema {
  variants: VariantTraitDescriptor[];
  colors: ColorTraitDescriptor[];
  probabilities: ProbabilityTraitDescriptor[];
  integers: IntegerTraitDescriptor[];
  booleans: BooleanTraitDescriptor[];
  totalCombinationsLabel: string;
}

export interface AvatarCoreOptions {
  seed: string;
  flip: boolean;
  rotate: number;
  scale: number;
  radius: number;
  translateX: number;
  translateY: number;
  backgroundColor: string[];
  backgroundType: ('solid' | 'gradientLinear')[];
  backgroundRotation: number;
}

export type DynamicStyleOptions = Record<string, unknown>;

export interface AvatarRenderState {
  styleId: SvgStyleId;
  core: AvatarCoreOptions;
  traits: DynamicStyleOptions;
}

export interface SavedAvatarWork {
  id: string;
  title: string;
  createdAt: string;
  state: AvatarRenderState;
  suiteGroup?: string;
  productCode?: string;
  roleSummary?: string;
  isOfficialSuite?: boolean;
}
