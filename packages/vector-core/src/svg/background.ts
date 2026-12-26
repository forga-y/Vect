import type { SvgDefsRegistry } from '../pipeline/defsRegistry';
import type { SeededPrng, VectorFrameOptions } from '../types/generator';
import { escapeXml, sanitizeHexColor } from './escape';

/** 解析 viewBox 四元数值 [minX, minY, width, height] */
export function parseViewBox(viewBox: string): {
  minX: number;
  minY: number;
  width: number;
  height: number;
} {
  const parts = viewBox
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (parts.length === 4 && parts.every((n) => Number.isFinite(n) && Math.abs(n) < 1e6)) {
    return {
      minX: parts[0],
      minY: parts[1],
      width: Math.max(1, parts[2]),
      height: Math.max(1, parts[3]),
    };
  }
  return { minX: 0, minY: 0, width: 200, height: 200 };
}

/**
 * 构建画板背景层 SVG（支持纯色 solid 与线性渐变 gradientLinear）
 * 若 backgroundColor 包含透明值或为空，则不输出背景矩形。
 */
export function buildBackgroundLayer(params: {
  viewBox: string;
  options: VectorFrameOptions;
  prng: SeededPrng;
  defs: SvgDefsRegistry;
}): string {
  const { viewBox, options, prng, defs } = params;
  const rawColors = options.backgroundColor ?? [];
  if (rawColors.length === 0) return '';

  const { minX, minY, width, height } = parseViewBox(viewBox);
  const bgType = prng.pick(options.backgroundType ?? ['solid'], 'solid');
  const normalizedColors = rawColors
    .map((c) => sanitizeHexColor(c, 'transparent'))
    .filter((c) => c !== 'transparent');

  if (normalizedColors.length === 0) return '';

  const radiusPercent = Math.max(0, Math.min(50, options.radius ?? 0));
  const rx = ((radiusPercent / 100) * Math.min(width, height)).toFixed(2);
  const rxAttr = radiusPercent > 0 ? ` rx="${rx}" ry="${rx}"` : '';

  if (bgType === 'gradientLinear' && normalizedColors.length >= 2) {
    const angle = prng.pick(options.backgroundRotation ?? [0], 0);
    const gradId = defs.registerLinearGradient({
      key: `bg-grad-${angle}`,
      colors: normalizedColors.slice(0, 4),
      angleDeg: angle,
    });
    return `<rect x="${minX}" y="${minY}" width="${width}" height="${height}"${rxAttr} fill="url(#${escapeXml(gradId)})"/>`;
  }

  const chosen = prng.pick(normalizedColors, normalizedColors[0]);
  return `<rect x="${minX}" y="${minY}" width="${width}" height="${height}"${rxAttr} fill="${escapeXml(chosen)}"/>`;
}
