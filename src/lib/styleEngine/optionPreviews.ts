import { toSvgDataUri } from '@vectorkit/vector-core';
import type { SvgStyleId } from '../../types/avatar';
import { renderPluginAvatar } from './registry';

export type OptionPreviewAspect = 'square' | 'portrait' | 'wide';

export interface OptionPreviewRenderDescriptor {
  kind: 'render';
  viewBox?: string;
  viewBoxOverrides?: Record<string, string>;
  baseTraits?: Record<string, unknown>;
  previewSlot?: string;
}

export interface OptionPreviewSwatchDescriptor {
  kind: 'swatch';
  swatches: Record<string, string[]>;
}

export type OptionPreviewDescriptor =
  | OptionPreviewRenderDescriptor
  | OptionPreviewSwatchDescriptor;

export type OptionVisualPreview =
  | { kind: 'swatch'; colors: string[]; aspect: OptionPreviewAspect }
  | { kind: 'image'; dataUri: string; aspect: OptionPreviewAspect };

const MAX_PREVIEW_CACHE = 480;
const previewCache = new Map<string, OptionVisualPreview>();

const PALETTE_CONTEXT_KEYS = new Set([
  'colorway',
  'skinColor',
  'hairColor',
  'clothingColor',
  'shoeColor',
  'inkColor',
  'accessoryColor',
  'palette',
  'paletteTheme',
  'terrainTheme',
  'colorMood',
]);

function setBoundedCache(key: string, value: OptionVisualPreview): void {
  if (previewCache.has(key)) {
    previewCache.delete(key);
  } else if (previewCache.size >= MAX_PREVIEW_CACHE) {
    const oldest = previewCache.keys().next().value;
    if (oldest !== undefined) {
      previewCache.delete(oldest);
    }
  }
  previewCache.set(key, value);
}

/** 解析生成器通过 extra().optionPreviewConfig 返回的标准化缩略图协议 */
export function parseOptionPreviewConfig(
  resolvedExtra?: Record<string, unknown>
): Record<string, OptionPreviewDescriptor> {
  const raw = resolvedExtra?.optionPreviewConfig;
  if (!raw || typeof raw !== 'object') return {};

  const parsed: Record<string, OptionPreviewDescriptor> = {};
  for (const [traitKey, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!value || typeof value !== 'object') continue;
    const candidate = value as Record<string, unknown>;
    if (candidate.kind === 'swatch' && candidate.swatches && typeof candidate.swatches === 'object') {
      const swatches: Record<string, string[]> = {};
      for (const [optKey, colors] of Object.entries(
        candidate.swatches as Record<string, unknown>
      )) {
        if (Array.isArray(colors)) {
          swatches[optKey] = colors.filter((c): c is string => typeof c === 'string');
        }
      }
      parsed[traitKey] = { kind: 'swatch', swatches };
    } else if (candidate.kind === 'render') {
      const viewBoxOverrides: Record<string, string> = {};
      if (candidate.viewBoxOverrides && typeof candidate.viewBoxOverrides === 'object') {
        for (const [optKey, vb] of Object.entries(
          candidate.viewBoxOverrides as Record<string, unknown>
        )) {
          if (typeof vb === 'string') viewBoxOverrides[optKey] = vb;
        }
      }
      parsed[traitKey] = {
        kind: 'render',
        viewBox: typeof candidate.viewBox === 'string' ? candidate.viewBox : undefined,
        viewBoxOverrides:
          Object.keys(viewBoxOverrides).length > 0 ? viewBoxOverrides : undefined,
        baseTraits:
          candidate.baseTraits && typeof candidate.baseTraits === 'object'
            ? (candidate.baseTraits as Record<string, unknown>)
            : undefined,
        previewSlot:
          typeof candidate.previewSlot === 'string' ? candidate.previewSlot : undefined,
      };
    }
  }
  return parsed;
}

export function inferPreviewAspect(viewBox?: string): OptionPreviewAspect {
  if (!viewBox) return 'square';
  const parts = viewBox
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) {
    return 'square';
  }
  const w = Math.max(1, parts[2]);
  const h = Math.max(1, parts[3]);
  if (h / w >= 1.32) return 'portrait';
  if (w / h >= 1.45) return 'wide';
  return 'square';
}

function applyPreviewViewBox(svg: string, nextViewBox: string): string {
  return svg.replace(/<svg\b([^>]*)>/i, (_full, attrs: string) => {
    let updated = attrs;
    if (/\bviewBox="[^"]*"/i.test(updated)) {
      updated = updated.replace(/\bviewBox="[^"]*"/i, `viewBox="${nextViewBox}"`);
    } else {
      updated = `${updated} viewBox="${nextViewBox}"`;
    }
    if (/\bpreserveAspectRatio="[^"]*"/i.test(updated)) {
      updated = updated.replace(
        /\bpreserveAspectRatio="[^"]*"/i,
        'preserveAspectRatio="xMidYMid meet"'
      );
    } else {
      updated = `${updated} preserveAspectRatio="xMidYMid meet"`;
    }
    return `<svg${updated}>`;
  });
}

function buildPaletteContext(
  traitKey: string,
  activeTraits: Record<string, unknown>
): Record<string, unknown> {
  const ctx: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(activeTraits)) {
    if (!PALETTE_CONTEXT_KEYS.has(k)) continue;
    // 整套造型缩略图保留其策展默认色盘，避免被当前锁定色盘同质化
    if (traitKey === 'outfitSet' && k === 'colorway') continue;
    ctx[k] = v;
  }
  return ctx;
}

/**
 * 为任意风格参数选项生成标准化图示或色卡预览（带 LRU 缓存）。
 * - 优先读取引擎返回的 `extra.optionPreviewConfig`；
 * - 未声明协议的非骨骼风格（图标/底纹/场景/徽章/像素/图表/DiceBear）自动走通用真实 SVG 微缩渲染兜底。
 */
export function getOptionVisualPreview(params: {
  styleId: SvgStyleId;
  seed: string;
  resolvedExtra?: Record<string, unknown>;
  traitKey: string;
  optionValue: string;
  activeTraits?: Record<string, unknown>;
}): OptionVisualPreview | null {
  const { styleId, seed, resolvedExtra, traitKey, optionValue, activeTraits = {} } = params;

  if (/^[0-9a-fA-F]{6}$/.test(optionValue)) {
    return { kind: 'swatch', colors: [`#${optionValue}`], aspect: 'square' };
  }
  if (optionValue === 'transparent') {
    return { kind: 'swatch', colors: ['transparent'], aspect: 'square' };
  }

  const configMap = parseOptionPreviewConfig(resolvedExtra);
  const descriptor = configMap[traitKey];

  if (descriptor?.kind === 'swatch') {
    const colors = descriptor.swatches[optionValue];
    if (colors && colors.length > 0) {
      return { kind: 'swatch', colors, aspect: 'square' };
    }
  }

  const paletteContext = buildPaletteContext(traitKey, activeTraits);
  const targetViewBox =
    descriptor?.kind === 'render'
      ? descriptor.viewBoxOverrides?.[optionValue] ?? descriptor.viewBox
      : undefined;

  const cacheKey = JSON.stringify([
    styleId,
    seed,
    traitKey,
    optionValue,
    paletteContext,
    targetViewBox ?? '',
    descriptor?.kind === 'render' ? descriptor.previewSlot ?? '' : '',
  ]);

  const cached = previewCache.get(cacheKey);
  if (cached) {
    setBoundedCache(cacheKey, cached);
    return cached;
  }

  const renderOptions: Record<string, unknown> = {
    seed,
    backgroundColor: ['F8F7F4'],
    ...paletteContext,
    ...(descriptor?.kind === 'render' && descriptor.baseTraits ? descriptor.baseTraits : {}),
    ...(descriptor?.kind === 'render' && descriptor.previewSlot
      ? { previewSlot: descriptor.previewSlot }
      : {}),
    [traitKey]: [optionValue],
    ...(optionValue !== 'none' ? { [`${traitKey}Probability`]: 100 } : {}),
  };

  try {
    const rendered = renderPluginAvatar(styleId, renderOptions);
    const svg = targetViewBox ? applyPreviewViewBox(rendered.svg, targetViewBox) : rendered.svg;
    const result: OptionVisualPreview = {
      kind: 'image',
      dataUri: targetViewBox ? toSvgDataUri(svg) : rendered.dataUri,
      aspect: inferPreviewAspect(targetViewBox),
    };
    setBoundedCache(cacheKey, result);
    return result;
  } catch {
    return null;
  }
}
