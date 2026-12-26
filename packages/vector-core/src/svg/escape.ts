/**
 * SVG / XML 属性与文本安全转义工具
 * 用于防止用户输入的颜色、标题或自定义标记破坏 SVG 文档结构。
 */
export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** 规范化十六进制颜色值（剔除非法字符，仅保留 3/6/8 位 Hex 或 transparent） */
export function sanitizeHexColor(raw: string | undefined, fallback = 'transparent'): string {
  if (!raw) return fallback;
  const cleaned = raw.trim().replace(/^#/, '');
  if (cleaned === 'transparent' || cleaned === 'none') return 'transparent';
  if (/^[a-fA-F0-9]{3}$|^[a-fA-F0-9]{6}$|^[a-fA-F0-9]{8}$/.test(cleaned)) {
    return `#${cleaned}`;
  }
  return fallback;
}
