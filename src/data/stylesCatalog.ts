import {
  getAllStylePlugins,
  getCharacterEnginePlugins,
  getGalleryStylePlugins,
} from '../lib/styleEngine';
import type { CuratedStyleEntry, MovementId, SvgStyleId } from '../types/avatar';

/**
 * 矢量图形库筛选分类定义
 */
export const MOVEMENTS: { id: MovementId; label: string; subtitle: string }[] = [
  { id: 'all', label: '全部图形', subtitle: '多源 SVG 插件体系 · 含自研扩展与 DiceBear 适配' },
  { id: 'editorial', label: '插画肖像', subtitle: '杂志人物与手绘线条' },
  { id: 'character', label: '角色剧场', subtitle: '潮流角色与趣味拟人' },
  { id: 'doodle', label: '涂鸦素描', subtitle: '自由笔触与实验草图' },
  { id: 'geometric', label: '几何抽象', subtitle: '包豪斯构成与极简符号' },
  { id: 'pixel', label: '像素复古', subtitle: '8-bit 网格与复古电子' },
];

export const CURATED_ART_PALETTES: {
  name: string;
  colors: string[];
}[] = [
  { name: 'Notion 莫兰迪（灰绿/雾蓝/暖灰）', colors: ['849173'] },
  { name: '雾霾蓝紫', colors: ['898ca8'] },
  { name: '暖陶工作室灰', colors: ['8d867a'] },
  { name: '暖白纸底', colors: ['f8f7f4'] },
  { name: '宋韵月白 / 宣纸', colors: ['f5f1e8', 'e8ece6'] },
  { name: '群青与暖杏', colors: ['dbeafe', 'eff4ff', 'ede9fe'] },
  { name: '包豪斯原色', colors: ['fef08a', 'bfdbfe', 'fecaca'] },
  { name: '落日赤陶', colors: ['ffedd5', 'fed7aa', 'fecdd3'] },
  { name: '暗夜墨蓝', colors: ['0f172a', '1e293b'] },
  { name: '透明底版', colors: ['transparent'] },
];

export const POETIC_SEEDS: string[] = [
  'Bauhaus-1919',
  'Kandinsky',
  'Matisse-Blue',
  'Kyoto-Rain',
  'atelier-noon',
  'Solstice',
  'Vesper',
  'Aether',
  'Monolith',
  'Kintsugi',
  'Copenhagen',
  'Velvet-Sun',
];

/**
 * 内部角色引擎规范列表（已从插件注册中心派生，不再在此手写重复元数据）
 */
export const CHARACTER_STYLES: CuratedStyleEntry[] = getCharacterEnginePlugins(false);

/**
 * 图形库使用的全量通用 SVG 插件列表（含自研扩展与 DiceBear 适配）
 */
export const CURATED_STYLES: CuratedStyleEntry[] = getGalleryStylePlugins();

/**
 * 全部已注册风格列表（含兼容别名）
 */
export const ALL_CURATED_STYLES: CuratedStyleEntry[] = getAllStylePlugins();

/**
 * 按 ID 索引的风格字典（从统一注册中心派生，Single Source of Truth）
 */
export const CURATED_STYLE_MAP: Record<SvgStyleId, CuratedStyleEntry> =
  ALL_CURATED_STYLES.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<SvgStyleId, CuratedStyleEntry>);
