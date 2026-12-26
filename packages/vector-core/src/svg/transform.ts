import type { SvgDefsRegistry } from '../pipeline/defsRegistry';
import type { VectorFrameOptions } from '../types/generator';
import { parseViewBox } from './background';
import { escapeXml } from './escape';

/**
 * 构建内容层全局变换属性与圆角裁切蒙版
 * 负责处理 flip / rotate / scale / translateX / translateY 与画板圆角裁切。
 */
export function applyFrameTransform(params: {
  body: string;
  viewBox: string;
  options: VectorFrameOptions;
  defs: SvgDefsRegistry;
}): { wrappedBody: string; clipAttr: string } {
  const { body, viewBox, options, defs } = params;
  const { minX, minY, width, height } = parseViewBox(viewBox);
  const cx = minX + width / 2;
  const cy = minY + height / 2;

  const transforms: string[] = [];

  if (options.translateX || options.translateY) {
    const dx = ((options.translateX ?? 0) / 100) * width;
    const dy = ((options.translateY ?? 0) / 100) * height;
    transforms.push(`translate(${dx.toFixed(2)}, ${dy.toFixed(2)})`);
  }

  const hasScale = typeof options.scale === 'number' && options.scale !== 100;
  const hasRotate = typeof options.rotate === 'number' && options.rotate !== 0;
  const hasFlip = Boolean(options.flip);

  if (hasFlip || hasRotate || hasScale) {
    const scaleRatio = hasScale ? Math.max(0.05, (options.scale ?? 100) / 100) : 1;
    const sx = hasFlip ? -scaleRatio : scaleRatio;
    const sy = scaleRatio;
    const rot = hasRotate ? options.rotate ?? 0 : 0;

    transforms.push(`translate(${cx.toFixed(2)}, ${cy.toFixed(2)})`);
    if (rot !== 0) transforms.push(`rotate(${rot.toFixed(2)})`);
    if (sx !== 1 || sy !== 1) transforms.push(`scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`);
    transforms.push(`translate(${(-cx).toFixed(2)}, ${(-cy).toFixed(2)})`);
  }

  const wrappedBody =
    transforms.length > 0 ? `<g transform="${transforms.join(' ')}">${body}</g>` : body;

  const radiusPercent = Math.max(0, Math.min(50, options.radius ?? 0));
  const shouldClip = options.clip !== false && radiusPercent > 0;
  let clipAttr = '';

  if (shouldClip) {
    const rx = ((radiusPercent / 100) * Math.min(width, height)).toFixed(2);
    const clipId = defs.register('frame-clip', (id) => {
      return `<clipPath id="${escapeXml(id)}"><rect x="${minX}" y="${minY}" width="${width}" height="${height}" rx="${rx}" ry="${rx}"/></clipPath>`;
    });
    clipAttr = ` clip-path="url(#${escapeXml(clipId)})"`;
  }

  return { wrappedBody, clipAttr };
}
