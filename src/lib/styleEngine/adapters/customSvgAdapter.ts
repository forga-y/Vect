import type { Style } from '@dicebear/core';
import { notionColorStyle } from '../customStyles/notionColor';
import type { SvgStylePlugin } from '../types';

/**
 * 自研通用 SVG 风格适配器
 * 用于挂载非第三方开源集合的自定义矢量插画体系；后续新增独立 SVG 风格仅需在此追加插件项。
 */
export const CUSTOM_SVG_PLUGINS: SvgStylePlugin[] = [
  {
    id: 'notionColor',
    packageName: 'custom/notion-color',
    displayName: 'Notion Color',
    zhName: '彩绘墨稿 · 多彩日常',
    source: 'custom-svg',
    sourceLabel: '自研 SVG 扩展',
    movement: 'editorial',
    movementLabel: '插画肖像',
    curatorialNote:
      '基于通用矢量渲染协议扩展的多彩手绘人像体系，保留标志性的黑白墨线与白皙纸感，同时开放服饰、发色、肤色、墨镜与配饰等 6 组独立色彩通道。',
    artDirection: '手绘墨线 + 莫兰迪彩衣 · 可调 6 维色板',
    recommendedSeeds: ['Backend-Engineer', 'Product-Lead', 'Design-Ops', 'Solstice'],
    featuredBackground: '849173',
    pairedStyleId: 'notionists',
    isCustomExtension: true,
    styleModule: notionColorStyle as unknown as Style<Record<string, unknown>>,
    codeExport: {
      varName: 'notionColorStyle',
      importPath: './lib/styleEngine/customStyles/notionColor',
      installCommand: 'npm install @dicebear/core  # 仅需基础矢量调度核心即可运行自研 SVG 风格包',
    },
  },
];
