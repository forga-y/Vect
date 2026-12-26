import type { EngineRenderResult } from '../types';

/** 将引擎渲染结果序列化为完整可独立下载的 SVG 文档 */
export function serializeSvgDocument(
  result: Pick<EngineRenderResult, 'viewBox' | 'body'>,
  options?: { backgroundColor?: string; size?: number }
): string {
  const bg = options?.backgroundColor;
  const sizeAttr = options?.size
    ? ` width="${options.size}" height="${options.size}"`
    : '';
  const bgRect =
    bg && bg !== 'transparent'
      ? `<rect x="-1000" y="-1000" width="3000" height="3000" fill="${bg.startsWith('#') ? bg : `#${bg}`}"/>`
      : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${result.viewBox}" fill="none"${sizeAttr}>${bgRect}${result.body}</svg>`;
}
