import type { SceneNode, Transform2D } from '../types/scene';
import { escapeXml } from './escape';

/**
 * 将抽象 SceneNode 节点树渲染为原生 SVG 字符串
 * 职责边界：
 * - 这是未来「商业编辑插画 / 植物风景 / 复古颗粒海报」与角色引擎共用的标准场景渲染口；
 * - 后续接入 Rough.js / Paper.js 时只需新增同名后端函数即可替换 path 节点的绘制实现。
 */

function formatTransform(transform?: Transform2D): string {
  if (!transform) return '';
  const ops: string[] = [];
  const x = transform.x ?? 0;
  const y = transform.y ?? 0;
  const rot = transform.rotation ?? 0;
  const sx = transform.scaleX ?? 1;
  const sy = transform.scaleY ?? 1;
  const ox = transform.originX ?? 0;
  const oy = transform.originY ?? 0;

  if (x !== 0 || y !== 0) ops.push(`translate(${x.toFixed(2)}, ${y.toFixed(2)})`);
  if (rot !== 0) ops.push(`rotate(${rot.toFixed(2)} ${ox.toFixed(2)} ${oy.toFixed(2)})`);
  if (sx !== 1 || sy !== 1) ops.push(`scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`);
  return ops.join(' ');
}

function buildNodeAttrs(node: SceneNode): string {
  const attrs: string[] = [`id="${escapeXml(node.id)}"`];
  const t = formatTransform(node.transform);
  if (t) attrs.push(`transform="${t}"`);
  if (typeof node.opacity === 'number' && node.opacity !== 1) {
    attrs.push(`opacity="${Math.max(0, Math.min(1, node.opacity)).toFixed(3)}"`);
  }
  if (node.blendMode) attrs.push(`style="mix-blend-mode:${escapeXml(node.blendMode)}"`);
  if (node.filterId) attrs.push(`filter="url(#${escapeXml(node.filterId)})"`);
  if (node.clipPathId) attrs.push(`clip-path="url(#${escapeXml(node.clipPathId)})"`);
  return attrs.join(' ');
}

/** 渲染单个场景节点 */
export function renderSceneNode(node: SceneNode): string {
  if (node.visible === false) return '';

  const commonAttrs = buildNodeAttrs(node);

  if (node.kind === 'fragment') {
    return `<g ${commonAttrs}>${node.markup}</g>`;
  }

  if (node.kind === 'path') {
    const pathAttrs = [`d="${escapeXml(node.d)}"`];
    if (node.fill) pathAttrs.push(`fill="${escapeXml(node.fill)}"`);
    if (node.stroke) pathAttrs.push(`stroke="${escapeXml(node.stroke)}"`);
    if (typeof node.strokeWidth === 'number') {
      pathAttrs.push(`stroke-width="${node.strokeWidth}"`);
    }
    if (node.strokeLinecap) pathAttrs.push(`stroke-linecap="${node.strokeLinecap}"`);
    if (node.strokeLinejoin) pathAttrs.push(`stroke-linejoin="${node.strokeLinejoin}"`);
    return `<path ${commonAttrs} ${pathAttrs.join(' ')}/>`;
  }

  const inner = node.children.map(renderSceneNode).join('');
  return `<g ${commonAttrs}>${inner}</g>`;
}

/** 按顺序渲染场景节点数组 */
export function renderSceneGraph(nodes: SceneNode[]): string {
  return nodes.map(renderSceneNode).join('');
}
