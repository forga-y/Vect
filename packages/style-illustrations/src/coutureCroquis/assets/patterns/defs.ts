import { escapeXml, type SvgDefsRegistry } from '@vectorkit/vector-core';
import type { CoutureColorway } from '../../types';

/**
 * D 类：可复用材质纹理与光影 <defs> 注册库
 * 全部经 @vectorkit/vector-core 的 SvgDefsRegistry 统一挂载到顶层单一 <defs>：
 * - paperGrad / paperGrain：冷压宣纸底色与纤维颗粒（multiply 不糊线）
 * - foldBlur / inkSoftFilter：高斯模糊柔和褶皱暗谷与克制洇墨微扰（scale <= 0.6）
 * - sideShadowGrad / sheenGrad：统一左上光源的圆柱体明暗与丝绒高光脊线
 * - 5 套无缝织物 <pattern>（四叶云纹、碎花织锦、朱红细格纹、仙鹤流云、生丝肌理）
 */
export interface CoutureDefsIds {
  paperGrad: string;
  paperGrain: string;
  washGrad: string;
  foldBlur: string;
  inkSoftFilter?: string;
  primaryGrad: string;
  secondaryGrad: string;
  bodiceGrad: string;
  accentGrad: string;
  featherGrad: string;
  sideShadowGrad: string;
  sheenGrad: string;
  quatrefoilInk: string;
  floralBrocade: string;
  crimsonPlaid: string;
  craneCloud: string;
  silkWeave: string;
}

export function registerClip(defs: SvgDefsRegistry, key: string, pathD: string): string {
  return defs.register(
    key,
    (id) => `<clipPath id="${escapeXml(id)}"><path d="${pathD}"/></clipPath>`
  );
}

export function registerCoutureDefs(
  defs: SvgDefsRegistry,
  palette: CoutureColorway,
  grainStrength = 9,
  handDrawnInk = true
): CoutureDefsIds {
  const paperGrad = defs.registerLinearGradient({
    key: 'cq-paper-bg',
    colors: [...palette.paperStops],
    angleDeg: 145,
  });

  const paperGrain = defs.registerGrainFilter(
    'cq-paper-grain',
    0.76,
    Math.max(0.02, Math.min(0.22, grainStrength / 100))
  );

  const foldBlur = defs.register('cq-fold-blur', (id) =>
    `<filter id="${escapeXml(id)}" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="5.2"/></filter>`
  );

  const washGrad = defs.register('cq-wash-bloom', (id) =>
    [
      `<radialGradient id="${escapeXml(id)}" cx="50%" cy="46%" r="52%">`,
      `<stop offset="0%" stop-color="${escapeXml(palette.washTint)}" stop-opacity="0.32"/>`,
      `<stop offset="60%" stop-color="${escapeXml(palette.washTint)}" stop-opacity="0.09"/>`,
      `<stop offset="100%" stop-color="${escapeXml(palette.washTint)}" stop-opacity="0"/>`,
      `</radialGradient>`,
    ].join('')
  );

  const inkSoftFilter = handDrawnInk
    ? defs.register('cq-ink-edge', (id) =>
        [
          `<filter id="${escapeXml(id)}" x="-4%" y="-4%" width="108%" height="108%">`,
          `<feTurbulence type="fractalNoise" baseFrequency="0.048" numOctaves="2" seed="11" result="warp"/>`,
          `<feDisplacementMap in="SourceGraphic" in2="warp" scale="0.58" xChannelSelector="R" yChannelSelector="G"/>`,
          `</filter>`,
        ].join('')
      )
    : undefined;

  const primaryGrad = defs.registerLinearGradient({
    key: 'cq-primary',
    colors: [...palette.primaryStops],
    angleDeg: 138,
  });

  const secondaryGrad = defs.registerLinearGradient({
    key: 'cq-secondary',
    colors: [...palette.secondaryStops],
    angleDeg: 150,
  });

  const bodiceGrad = defs.registerLinearGradient({
    key: 'cq-bodice',
    colors: [...palette.bodiceStops],
    angleDeg: 142,
  });

  const accentGrad = defs.registerLinearGradient({
    key: 'cq-accent',
    colors: [...palette.accentStops],
    angleDeg: 130,
  });

  const featherGrad = defs.registerLinearGradient({
    key: 'cq-feather',
    colors: [...palette.featherStops],
    angleDeg: 155,
  });

  const sideShadowGrad = defs.register('cq-side-shadow', (id) =>
    [
      `<linearGradient id="${escapeXml(id)}" x1="0%" y1="0%" x2="100%" y2="8%">`,
      `<stop offset="0%" stop-color="${escapeXml(palette.paperStops[0])}" stop-opacity="0.16"/>`,
      `<stop offset="46%" stop-color="${escapeXml(palette.ink)}" stop-opacity="0"/>`,
      `<stop offset="86%" stop-color="${escapeXml(palette.ink)}" stop-opacity="0.18"/>`,
      `<stop offset="100%" stop-color="${escapeXml(palette.ink)}" stop-opacity="0.28"/>`,
      `</linearGradient>`,
    ].join('')
  );

  const sheenGrad = defs.register('cq-sheen', (id) =>
    [
      `<linearGradient id="${escapeXml(id)}" x1="0%" y1="0%" x2="100%" y2="0%">`,
      `<stop offset="0%" stop-color="${escapeXml(palette.paperStops[0])}" stop-opacity="0"/>`,
      `<stop offset="48%" stop-color="${escapeXml(palette.paperStops[0])}" stop-opacity="0.34"/>`,
      `<stop offset="100%" stop-color="${escapeXml(palette.paperStops[0])}" stop-opacity="0"/>`,
      `</linearGradient>`,
    ].join('')
  );

  const quatrefoilInk = defs.register('cq-pat-quatrefoil', (id) =>
    [
      `<pattern id="${escapeXml(id)}" width="15" height="15" patternUnits="userSpaceOnUse">`,
      `<rect width="15" height="15" fill="${escapeXml(palette.ink)}"/>`,
      `<path d="M7.5 1.3 C9.4 1.3 10 3 9.8 4.9 C11.7 4.7 13.7 5.3 13.7 7.5 C13.7 9.7 11.7 10.3 9.8 10.1 C10 12 9.4 13.7 7.5 13.7 C5.6 13.7 5 12 5.2 10.1 C3.3 10.3 1.3 9.7 1.3 7.5 C1.3 5.3 3.3 4.7 5.2 4.9 C5 3 5.6 1.3 7.5 1.3 Z" fill="${escapeXml(palette.paperStops[0])}"/>`,
      `<circle cx="7.5" cy="7.5" r="1.2" fill="${escapeXml(palette.ink)}" fill-opacity="0.22"/>`,
      `</pattern>`,
    ].join('')
  );

  const floralBrocade = defs.register('cq-pat-floral', (id) =>
    [
      `<pattern id="${escapeXml(id)}" width="24" height="24" patternUnits="userSpaceOnUse">`,
      `<circle cx="6" cy="7" r="2.4" fill="${escapeXml(palette.blossomTone)}" fill-opacity="0.46"/>`,
      `<circle cx="6" cy="7" r="0.9" fill="#fef08a" fill-opacity="0.88"/>`,
      `<path d="M5 10 Q2 13 4 16 M8 9 Q12 10 10 14" fill="none" stroke="#365314" stroke-opacity="0.42" stroke-width="0.8"/>`,
      `<circle cx="17" cy="17" r="2" fill="${escapeXml(palette.blossomTone)}" fill-opacity="0.38"/>`,
      `<circle cx="17" cy="17" r="0.7" fill="#fef9c3" fill-opacity="0.82"/>`,
      `<ellipse cx="15" cy="6" rx="2.7" ry="1.2" transform="rotate(-24 15 6)" fill="#4d7c0f" fill-opacity="0.32"/>`,
      `<path d="M2 20 Q5 18 8 21" fill="none" stroke="${escapeXml(palette.gold)}" stroke-opacity="0.3" stroke-width="0.7"/>`,
      `</pattern>`,
    ].join('')
  );

  const crimsonPlaid = defs.register('cq-pat-plaid', (id) =>
    [
      `<pattern id="${escapeXml(id)}" width="12" height="14" patternUnits="userSpaceOnUse">`,
      `<rect width="12" height="14" fill="${escapeXml(palette.paperStops[0])}"/>`,
      `<line x1="0" y1="4.5" x2="12" y2="4.5" stroke="${escapeXml(palette.plaidStripe)}" stroke-opacity="0.6" stroke-width="0.95"/>`,
      `<line x1="0" y1="10.5" x2="12" y2="10.5" stroke="${escapeXml(palette.ink)}" stroke-opacity="0.24" stroke-width="0.7"/>`,
      `<line x1="4" y1="0" x2="4" y2="14" stroke="${escapeXml(palette.plaidStripe)}" stroke-opacity="0.26" stroke-width="0.65"/>`,
      `<line x1="9" y1="0" x2="9" y2="14" stroke="${escapeXml(palette.ink)}" stroke-opacity="0.18" stroke-width="0.55"/>`,
      `</pattern>`,
    ].join('')
  );

  const craneCloud = defs.register('cq-pat-cloud', (id) =>
    [
      `<pattern id="${escapeXml(id)}" width="34" height="24" patternUnits="userSpaceOnUse">`,
      `<path d="M2 14 C8 8, 16 8, 22 14 C25 17, 30 17, 32 14" fill="none" stroke="${escapeXml(palette.gold)}" stroke-opacity="0.46" stroke-width="1"/>`,
      `<path d="M5 18 C11 13, 18 13, 24 18" fill="none" stroke="${escapeXml(palette.ink)}" stroke-opacity="0.18" stroke-width="0.75"/>`,
      `<circle cx="14" cy="7" r="1.4" fill="${escapeXml(palette.blossomTone)}" fill-opacity="0.32"/>`,
      `<circle cx="27" cy="6" r="1.1" fill="${escapeXml(palette.gold)}" fill-opacity="0.4"/>`,
      `</pattern>`,
    ].join('')
  );

  const silkWeave = defs.register('cq-pat-silk', (id) =>
    [
      `<pattern id="${escapeXml(id)}" width="8" height="8" patternUnits="userSpaceOnUse">`,
      `<line x1="0" y1="3" x2="8" y2="3" stroke="${escapeXml(palette.ink)}" stroke-opacity="0.06" stroke-width="0.6"/>`,
      `<line x1="3" y1="0" x2="3" y2="8" stroke="${escapeXml(palette.gold)}" stroke-opacity="0.08" stroke-width="0.6"/>`,
      `</pattern>`,
    ].join('')
  );

  return {
    paperGrad,
    paperGrain,
    washGrad,
    foldBlur,
    inkSoftFilter,
    primaryGrad,
    secondaryGrad,
    bodiceGrad,
    accentGrad,
    featherGrad,
    sideShadowGrad,
    sheenGrad,
    quatrefoilInk,
    floralBrocade,
    crimsonPlaid,
    craneCloud,
    silkWeave,
  };
}
