import { escapeXml } from './escape';

/**
 * 将完整 SVG 字符串编码为浏览器与 <img> 标签通用的 Data URI
 * 采用 UTF-8 URL 编码而非 Base64，体积极小且在调试面板中可读。
 */
export function toSvgDataUri(svg: string): string {
  const encoded = encodeURIComponent(svg)
    .replace(/'/g, '%27')
    .replace(/"/g, '%22');
  return `data:image/svg+xml;charset=utf-8,${encoded}`;
}

/** 将属性对象序列化为安全的 SVG 标签属性串 */
export function serializeSvgAttributes(
  attrs: Record<string, string | number | undefined>
): string {
  return Object.entries(attrs)
    .filter(([, value]) => value !== undefined && value !== '')
    .map(([key, value]) => `${key}="${escapeXml(String(value))}"`)
    .join(' ');
}

/** 封装完整独立的 <svg> 文档 */
export function assembleSvgDocument(params: {
  attributes: Record<string, string | number | undefined>;
  defsMarkup?: string;
  body: string;
}): string {
  const mergedAttrs: Record<string, string | number | undefined> = {
    xmlns: 'http://www.w3.org/2000/svg',
    ...params.attributes,
  };
  const attrStr = serializeSvgAttributes(mergedAttrs);
  const defs = params.defsMarkup ?? '';
  return `<svg ${attrStr}>${defs}${params.body}</svg>`;
}
