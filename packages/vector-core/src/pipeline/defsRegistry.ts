import { escapeXml } from '../svg/escape';

/**
 * SVG <defs> 资源注册与去重表
 * 职责边界：
 * - 统一管理渐变、滤镜（颗粒噪点 / 阴影 / 光照）、图案与裁切蒙版；
 * - 通过确定性命名空间前缀避免同一页面内多个 SVG 实例发生 ID 冲突。
 */
export class SvgDefsRegistry {
  private readonly entries = new Map<string, string>();
  private readonly prefix: string;

  constructor(prefix = 'vk') {
    this.prefix = prefix;
  }

  /** 注册一条原始 <defs> 片段并返回唯一安全 ID */
  register(rawKey: string, buildMarkup: (resolvedId: string) => string): string {
    const safeKey = rawKey.replace(/[^a-zA-Z0-9_-]/g, '-');
    const resolvedId = `${this.prefix}-${safeKey}`;
    if (!this.entries.has(resolvedId)) {
      this.entries.set(resolvedId, buildMarkup(resolvedId));
    }
    return resolvedId;
  }

  /** 快捷注册线性渐变（供背景与高级插画光影复用） */
  registerLinearGradient(params: {
    key: string;
    colors: string[];
    angleDeg?: number;
  }): string {
    const { key, colors, angleDeg = 0 } = params;
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    const x1 = (50 + Math.cos(rad + Math.PI) * 50).toFixed(1);
    const y1 = (50 + Math.sin(rad + Math.PI) * 50).toFixed(1);
    const x2 = (50 + Math.cos(rad) * 50).toFixed(1);
    const y2 = (50 + Math.sin(rad) * 50).toFixed(1);

    return this.register(key, (id) => {
      const safeColors = colors.length === 1 ? [colors[0], colors[0]] : colors;
      const stops = safeColors
        .map((color, idx) => {
          const offset = ((idx / Math.max(1, safeColors.length - 1)) * 100).toFixed(1);
          return `<stop offset="${offset}%" stop-color="${escapeXml(color)}"/>`;
        })
        .join('');
      return `<linearGradient id="${escapeXml(id)}" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%">${stops}</linearGradient>`;
    });
  }

  /** 快捷注册纸张颗粒噪点滤镜（复古印刷与编辑插画常用材质） */
  registerGrainFilter(key = 'grain', baseFrequency = 0.72, opacity = 0.12): string {
    return this.register(key, (id) => {
      const safeOpacity = Math.max(0, Math.min(1, opacity)).toFixed(2);
      return [
        `<filter id="${escapeXml(id)}" x="0%" y="0%" width="100%" height="100%">`,
        `<feTurbulence type="fractalNoise" baseFrequency="${baseFrequency}" numOctaves="2" stitchTiles="stitch" result="noise"/>`,
        `<feColorMatrix type="saturate" values="0" in="noise" result="mono"/>`,
        `<feComponentTransfer in="mono" result="soft"><feFuncA type="linear" slope="${safeOpacity}"/></feComponentTransfer>`,
        `<feBlend mode="multiply" in="SourceGraphic" in2="soft"/>`,
        `</filter>`,
      ].join('');
    });
  }

  /** 获取当前命名空间前缀 */
  getPrefix(): string {
    return this.prefix;
  }

  /** 判断当前是否存在已注册资源 */
  hasEntries(): boolean {
    return this.entries.size > 0;
  }

  /** 输出 <defs> 内部原始标记片段，便于与其他 defs 合并而无需正则剥离标签 */
  innerMarkup(): string {
    if (this.entries.size === 0) return '';
    return Array.from(this.entries.values()).join('');
  }

  /** 输出完整 <defs>...</defs> 字符串；若为空则返回空串 */
  toMarkup(): string {
    if (this.entries.size === 0) return '';
    return `<defs>${this.innerMarkup()}</defs>`;
  }
}
