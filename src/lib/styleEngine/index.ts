/**
 * 多源 SVG 风格插件总线（统一导出入口）
 * 位于标准 Web `src/lib/` 基础设施适配层：
 * - 统一调度 DiceBear 集合、自研 SVG（notionColor）与独立角色数据包（@vectorkit/style-characters）
 * - 对业务页面与组件暴露唯一注册与渲染接口
 */
export * from './types';
export * from './registry';
export * from './optionPreviews';

