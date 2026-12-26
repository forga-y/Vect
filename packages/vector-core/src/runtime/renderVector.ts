import { SvgDefsRegistry } from '../pipeline/defsRegistry';
import { createScopedIdPrefix, createSeededPrng } from '../prng/seededPrng';
import { buildBackgroundLayer } from '../svg/background';
import { assembleSvgDocument, toSvgDataUri } from '../svg/serialize';
import { applyFrameTransform } from '../svg/transform';
import type {
  VectorFrameOptions,
  VectorGenerator,
  VectorRenderResult,
} from '../types/generator';

/**
 * 通用程序化矢量运行时渲染入口（零第三方依赖）
 * 架构职责：
 * - 统一驱动任意实现 VectorGenerator 契约的风格引擎（角色、插画、几何图形、外部适配器）；
 * - 负责确定性 seed 随机化、隔离命名空间的 <defs> 资源注册、背景/变换/圆角裁切包装与 Data URI 输出。
 */
export function renderVector<TOptions extends object = Record<string, unknown>>(
  generator: VectorGenerator<TOptions>,
  rawOptions: Partial<TOptions> & VectorFrameOptions = {}
): VectorRenderResult {
  // 清洗 undefined / null / 空数组参数，避免干扰默认值回退
  const options: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(rawOptions)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value) && value.length === 0) continue;
    options[key] = value;
  }

  const seed = typeof options.seed === 'string' ? options.seed : '';
  const prng = createSeededPrng(seed);
  const frameOptions = options as VectorFrameOptions;
  // 按生成器标识 + seed 派生确定性命名空间，消除同页多实例 SVG ID 冲突
  const defsPrefix = createScopedIdPrefix(generator.meta.title ?? 'vk', seed);
  const defs = new SvgDefsRegistry(defsPrefix);

  // 调用具体领域生成器的纯绘制函数，并注入顶层 <defs> 注册表
  const created = generator.create({
    prng,
    options: options as Partial<TOptions> & VectorFrameOptions,
    defs,
  });

  const viewBox = created.attributes.viewBox || '0 0 200 200';
  const bgLayer = buildBackgroundLayer({
    viewBox,
    options: frameOptions,
    prng,
    defs,
  });

  const { wrappedBody, clipAttr } = applyFrameTransform({
    body: created.body,
    viewBox,
    options: frameOptions,
    defs,
  });

  const svgAttrs: Record<string, string | number | undefined> = {
    ...created.attributes,
    viewBox,
  };
  if (typeof frameOptions.size === 'number' && frameOptions.size > 0) {
    svgAttrs.width = frameOptions.size;
    svgAttrs.height = frameOptions.size;
  }

  const extraDefs = created.defs
    ? created.defs.replace(/^<defs>([\s\S]*)<\/defs>$/, '$1')
    : '';
  const combinedDefsInner = `${extraDefs}${defs.innerMarkup()}`;
  const combinedDefs = combinedDefsInner ? `<defs>${combinedDefsInner}</defs>` : '';

  const innerContent = clipAttr ? `<g${clipAttr}>${bgLayer}${wrappedBody}</g>` : `${bgLayer}${wrappedBody}`;

  const svg = assembleSvgDocument({
    attributes: svgAttrs,
    defsMarkup: combinedDefs,
    body: innerContent,
  });

  const extra = typeof created.extra === 'function' ? created.extra() : {};

  return {
    svg,
    dataUri: toSvgDataUri(svg),
    extra,
  };
}
