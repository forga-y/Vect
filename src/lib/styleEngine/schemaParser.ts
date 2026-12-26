import type { VectorSchema } from '@vectorkit/vector-core';
import type {
  BooleanTraitDescriptor,
  ColorTraitDescriptor,
  IntegerTraitDescriptor,
  ParsedStyleSchema,
  ProbabilityTraitDescriptor,
  VariantTraitDescriptor,
} from '../../types/avatar';
import { formatTraitLabel } from './traitLabels';

const IGNORED_BACKGROUND_KEYS = new Set([
  'backgroundColor',
  'backgroundType',
  'backgroundRotation',
]);

const IGNORED_TRANSFORM_KEYS = new Set([
  'rotate',
  'scale',
  'radius',
  'translateX',
  'translateY',
  'size',
]);

/**
 * 解析任意 @vectorkit/vector-core 插件声明的 VectorSchema，生成前端通用控件描述符
 * 职责边界：纯转换函数，无全局状态与副作用。
 */
export function parseVectorSchema(schema: VectorSchema): ParsedStyleSchema {
  const properties = schema.properties ?? {};

  const variants: VariantTraitDescriptor[] = [];
  const colors: ColorTraitDescriptor[] = [];
  const probabilities: ProbabilityTraitDescriptor[] = [];
  const integers: IntegerTraitDescriptor[] = [];
  const booleans: BooleanTraitDescriptor[] = [];

  for (const [key, prop] of Object.entries(properties)) {
    if (IGNORED_BACKGROUND_KEYS.has(key)) continue;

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
      } else if (!IGNORED_TRANSFORM_KEYS.has(key)) {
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
