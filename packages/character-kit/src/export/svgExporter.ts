import { assembleSvgDocument, parseViewBox, sanitizeHexColor } from '@vectorkit/vector-core';
import type { EngineRenderResult } from '../types';

/**
 * 将角色引擎渲染结果序列化为完整可独立下载的 SVG 文档
 * 统一复用 @vectorkit/vector-core 的 viewBox 解析、颜色安全校验与文档封装能力，避免重复拼装。
 */
export function serializeSvgDocument(
  result: Pick<EngineRenderResult, 'viewBox' | 'body' | 'defs'>,
  options?: { backgroundColor?: string; size?: number }
): string {
  const { minX, minY, width, height } = parseViewBox(result.viewBox);
  const rawBg = options?.backgroundColor;
  const safeBg =
    rawBg && rawBg !== 'transparent' ? sanitizeHexColor(rawBg, 'transparent') : 'transparent';

  const bgRect =
    safeBg !== 'transparent'
      ? `<rect x="${minX}" y="${minY}" width="${width}" height="${height}" fill="${safeBg}"/>`
      : '';

  const attributes: Record<string, string | number | undefined> = {
    viewBox: result.viewBox,
    fill: 'none',
  };
  if (typeof options?.size === 'number' && options.size > 0) {
    attributes.width = options.size;
    attributes.height = options.size;
  }

  return assembleSvgDocument({
    attributes,
    defsMarkup: result.defs,
    body: `${bgRect}${result.body}`,
  });
}
