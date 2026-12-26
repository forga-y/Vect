import { escapeXml } from '@vectorkit/vector-core';
import { registerClip } from '../patterns/defs';
import type { OutfitRenderContext, PosedOutfitRenderer } from '../../types';

/**
 * 造型四：淡青金绣羽绒袖 · 丝绒垂坠蓬裙（参考手绘最右款）
 * 核心工艺：
 * - 立领与衣身共享同一块淡青织锦渐层（bodiceGrad），零悬浮灰色拼块；
 * - 藕粉羽绒泡泡袖从肩根（sL/sR 向内收 12px）无缝生出，多层绒羽叠画消除裸露缝隙；
 * - 苔绿丝绒蓬裙以 feGaussianBlur 暗谷 + sheenGrad 高光脊线 + 波浪底摆呈现高级丝绒垂坠感。
 */
function buildFeatherPuffPath(
  sx: number,
  sy: number,
  ex: number,
  ey: number,
  side: -1 | 1
): string {
  const rootX = sx - side * 12;
  const rootY = sy + 2;
  const apexX = sx + side * 26;
  const apexY = sy + 18;
  const midOuterX = ex + side * 22;
  const midOuterY = ey + 2;
  const tipX = ex + side * 8;
  const tipY = ey + 48;
  const innerX = ex - side * 14;
  const innerY = ey + 30;
  return [
    `M${rootX.toFixed(1)} ${rootY.toFixed(1)}`,
    `C${(sx + side * 10).toFixed(1)} ${(sy - 14).toFixed(1)}, ${(apexX + side * 4).toFixed(1)} ${(sy - 2).toFixed(1)}, ${apexX.toFixed(1)} ${apexY.toFixed(1)}`,
    `C${(midOuterX + side * 6).toFixed(1)} ${(sy + 48).toFixed(1)}, ${(midOuterX + side * 4).toFixed(1)} ${(ey + 18).toFixed(1)}, ${tipX.toFixed(1)} ${tipY.toFixed(1)}`,
    `Q${(tipX - side * 5).toFixed(1)} ${(tipY + 4).toFixed(1)} ${(innerX + side * 4).toFixed(1)} ${(tipY - 10).toFixed(1)}`,
    `C${(innerX - side * 4).toFixed(1)} ${(innerY - 10).toFixed(1)}, ${(rootX + side * 4).toFixed(1)} ${(sy + 42).toFixed(1)}, ${rootX.toFixed(1)} ${(sy + 18).toFixed(1)} Z`,
  ].join(' ');
}

function buildFeatherStrokes(
  sx: number,
  sy: number,
  ex: number,
  ey: number,
  side: -1 | 1,
  color: string
): string {
  return Array.from({ length: 11 }, (_, i) => {
    const t = i / 10;
    const x1 = sx - side * 4 + side * (6 + Math.sin(t * Math.PI) * 14);
    const y1 = sy + 12 + t * 56;
    const x2 = x1 + side * (12 + (i % 3) * 4);
    const y2 = y1 + 16 + (i % 2) * 5;
    return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} Q${((x1 + x2) * 0.5 + side * 3).toFixed(1)} ${(y1 + 6).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${color}" stroke-opacity="${(0.24 + (i % 3) * 0.08).toFixed(2)}" stroke-width="1.15" stroke-linecap="round"/>`;
  }).join('');
}

export const renderMossVelvetFeather: PosedOutfitRenderer = (ctx: OutfitRenderContext) => {
  const { rig, palette, defs, ids, inkWidth } = ctx;
  const sw = inkWidth.toFixed(2);
  const ink = escapeXml(palette.ink);
  const gold = escapeXml(palette.gold);
  const paper = escapeXml(palette.paperStops[0]);

  const nb = rig.neckBase;
  const sL = rig.shoulderL;
  const sR = rig.shoulderR;
  const wL = rig.waistL;
  const wR = rig.waistR;
  const hL = rig.hipL;
  const hR = rig.hipR;
  const midX = (wL.x + wR.x) * 0.5;
  const sway = rig.sway;

  // 淡青立领修身衣身（立领+肩斜+胸腰一体成型）
  const collarTopY = nb.y - 16;
  const bodicePath = [
    `M${(nb.x - 8.4).toFixed(1)} ${collarTopY.toFixed(1)}`,
    `Q${nb.x.toFixed(1)} ${(collarTopY + 3).toFixed(1)} ${(nb.x + 8.4).toFixed(1)} ${collarTopY.toFixed(1)}`,
    `L${(nb.x + 11.4).toFixed(1)} ${(nb.y - 2).toFixed(1)}`,
    `Q${(sR.x - 14).toFixed(1)} ${(sR.y - 2).toFixed(1)} ${(sR.x - 2).toFixed(1)} ${(sR.y + 4).toFixed(1)}`,
    `C${(rig.bustR.x + 2).toFixed(1)} ${(rig.bustR.y + 20).toFixed(1)}, ${(wR.x + 2).toFixed(1)} ${(wR.y - 6).toFixed(1)}, ${wR.x.toFixed(1)} ${(wR.y + 12).toFixed(1)}`,
    `L${wL.x.toFixed(1)} ${(wL.y + 12).toFixed(1)}`,
    `C${(wL.x - 2).toFixed(1)} ${(wL.y - 6).toFixed(1)}, ${(rig.bustL.x - 2).toFixed(1)} ${(rig.bustL.y + 20).toFixed(1)}, ${(sL.x + 2).toFixed(1)} ${(sL.y + 4).toFixed(1)}`,
    `Q${(sL.x + 14).toFixed(1)} ${(sL.y - 2).toFixed(1)} ${(nb.x - 11.4).toFixed(1)} ${(nb.y - 2).toFixed(1)} Z`,
  ].join(' ');
  const bodiceClip = registerClip(defs, 'cq-moss-bodice-clip', bodicePath);

  // 藕粉羽绒泡泡袖（从肩根内侧生出，自然包裹肩头零露缝）
  const featherL = buildFeatherPuffPath(sL.x, sL.y, rig.elbowL.x, rig.elbowL.y, -1);
  const featherR = buildFeatherPuffPath(sR.x, sR.y, rig.elbowR.x, rig.elbowR.y, 1);
  const featherClipL = registerClip(defs, 'cq-feather-l-clip', featherL);
  const featherClipR = registerClip(defs, 'cq-feather-r-clip', featherR);

  // 苔绿丝绒大蓬裙（腰部聚褶膨出，底部自然波浪裙摆）
  const skirtTopY = wL.y + 10;
  const skirtHemY = rig.hemY - 10;
  const skirtWideL = hL.x - 62 + sway * 0.35;
  const skirtWideR = hR.x + 62 + sway * 0.35;
  const skirtHemL = midX - 88 + sway * 0.45;
  const skirtHemR = midX + 90 + sway * 0.45;
  const skirtPath = [
    `M${(wL.x - 2).toFixed(1)} ${skirtTopY.toFixed(1)}`,
    `Q${midX.toFixed(1)} ${(skirtTopY - 4).toFixed(1)} ${(wR.x + 2).toFixed(1)} ${skirtTopY.toFixed(1)}`,
    `C${(skirtWideR - 14).toFixed(1)} ${(hR.y - 14).toFixed(1)}, ${(skirtWideR + 4).toFixed(1)} ${(hR.y + 62).toFixed(1)}, ${skirtHemR.toFixed(1)} ${(skirtHemY - 6).toFixed(1)}`,
    `Q${(midX + 58).toFixed(1)} ${(skirtHemY + 12).toFixed(1)} ${(midX + 28).toFixed(1)} ${(skirtHemY + 2).toFixed(1)}`,
    `Q${midX.toFixed(1)} ${(skirtHemY + 14).toFixed(1)} ${(midX - 28).toFixed(1)} ${(skirtHemY + 1).toFixed(1)}`,
    `Q${(midX - 60).toFixed(1)} ${(skirtHemY + 13).toFixed(1)} ${skirtHemL.toFixed(1)} ${(skirtHemY - 4).toFixed(1)}`,
    `C${(skirtWideL - 4).toFixed(1)} ${(hL.y + 62).toFixed(1)}, ${(skirtWideL + 14).toFixed(1)} ${(hL.y - 14).toFixed(1)}, ${(wL.x - 2).toFixed(1)} ${skirtTopY.toFixed(1)} Z`,
  ].join(' ');
  const skirtClip = registerClip(defs, 'cq-moss-skirt-clip', skirtPath);

  // 高斯模糊柔和暗谷与丝绒高光脊线
  const velvetFolds = [-0.72, -0.38, -0.06, 0.28, 0.62].map((r, idx) => {
    const topX = midX + r * 20;
    const botX = midX + r * 86;
    const widthTop = 4;
    const widthBot = 14 + (idx % 2) * 5;
    return `<path d="M${(topX - widthTop).toFixed(1)} ${(skirtTopY + 18).toFixed(1)} Q${((topX + botX) * 0.5 - widthBot * 0.45).toFixed(1)} ${((skirtTopY + skirtHemY) * 0.5).toFixed(1)} ${(botX - widthBot).toFixed(1)} ${(skirtHemY + 8).toFixed(1)} L${(botX + widthBot).toFixed(1)} ${(skirtHemY + 8).toFixed(1)} Q${((topX + botX) * 0.5 + widthBot * 0.45).toFixed(1)} ${((skirtTopY + skirtHemY) * 0.5).toFixed(1)} ${(topX + widthTop).toFixed(1)} ${(skirtTopY + 18).toFixed(1)} Z" fill="${ink}" fill-opacity="${(0.24 + (idx % 2) * 0.08).toFixed(2)}" filter="url(#${escapeXml(ids.foldBlur)})"/>`;
  }).join('');

  const velvetSheens = [-0.54, -0.22, 0.12, 0.46].map((r) => {
    const x = midX + r * 74;
    const rx = midX + r * 18;
    return `<path d="M${(rx - 3).toFixed(1)} ${(skirtTopY + 24).toFixed(1)} Q${((rx + x) * 0.5 - 6).toFixed(1)} ${(hL.y + 42).toFixed(1)} ${(x - 10).toFixed(1)} ${(skirtHemY - 8).toFixed(1)} L${(x + 12).toFixed(1)} ${(skirtHemY - 8).toFixed(1)} Q${((rx + x) * 0.5 + 8).toFixed(1)} ${(hL.y + 42).toFixed(1)} ${(rx + 4).toFixed(1)} ${(skirtTopY + 24).toFixed(1)} Z" fill="url(#${escapeXml(ids.sheenGrad)})" filter="url(#${escapeXml(ids.foldBlur)})"/>`;
  }).join('');

  // 腰头细褶线与微光珠点
  const waistGathers = Array.from({ length: 7 }, (_, i) => {
    const t = i / 6;
    const x1 = wL.x + 2 + t * (wR.x - wL.x - 4);
    const x2 = x1 + (t - 0.5) * 16;
    return `<line x1="${x1.toFixed(1)}" y1="${(skirtTopY + 2).toFixed(1)}" x2="${x2.toFixed(1)}" y2="${(skirtTopY + 24).toFixed(1)}" stroke="${ink}" stroke-opacity="0.34" stroke-width="0.7"/>`;
  }).join('');

  const shimmerDots = [
    [-52, 86], [-28, 124], [-8, 92], [18, 148], [46, 108], [-40, 178], [12, 206], [58, 168],
  ].map(([dx, dy], i) =>
    `<circle cx="${(midX + dx).toFixed(1)}" cy="${(skirtTopY + dy).toFixed(1)}" r="${(i % 2 === 0 ? 1.1 : 0.85).toFixed(2)}" fill="${paper}" fill-opacity="0.52"/>`
  ).join('');

  return {
    back: '',
    front: `
      <g id="outfit-moss-velvet-feather">
        <!-- 1. 苔绿丝绒大蓬裙 -->
        <path d="${skirtPath}" fill="url(#${escapeXml(ids.primaryGrad)})" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <g clip-path="url(#${escapeXml(skirtClip)})">
          ${velvetFolds}
          ${velvetSheens}
          ${waistGathers}
          ${shimmerDots}
          <path d="${skirtPath}" fill="url(#${escapeXml(ids.sideShadowGrad)})"/>
        </g>

        <!-- 2. 淡青立领修身衣身（一体成型） -->
        <path d="${bodicePath}" fill="url(#${escapeXml(ids.bodiceGrad)})" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <g clip-path="url(#${escapeXml(bodiceClip)})">
          <!-- 右下侧小朵织花 -->
          <rect x="${(midX - 8).toFixed(1)}" y="${(rig.bustL.y + 8).toFixed(1)}" width="42" height="58" fill="url(#${escapeXml(ids.floralBrocade)})" fill-opacity="0.72"/>
          <!-- 中式曲襟滚边与盘扣 -->
          <path d="M${nb.x.toFixed(1)} ${(collarTopY + 4).toFixed(1)} L${nb.x.toFixed(1)} ${(nb.y + 2).toFixed(1)} Q${(nb.x + 11).toFixed(1)} ${(nb.y + 8).toFixed(1)} ${(sR.x - 2).toFixed(1)} ${(sR.y + 12).toFixed(1)}" fill="none" stroke="${paper}" stroke-opacity="0.72" stroke-width="1.3"/>
          <circle cx="${nb.x.toFixed(1)}" cy="${(nb.y - 7).toFixed(1)}" r="1.4" fill="${gold}"/>
          <circle cx="${(nb.x + 8).toFixed(1)}" cy="${(nb.y + 8).toFixed(1)}" r="1.3" fill="${gold}"/>
          <!-- 胸前织金团花徽章 -->
          <ellipse cx="${midX.toFixed(1)}" cy="${(rig.bustL.y + 2).toFixed(1)}" rx="11.5" ry="15.5" fill="url(#${escapeXml(ids.accentGrad)})" stroke="${gold}" stroke-width="1"/>
          <ellipse cx="${midX.toFixed(1)}" cy="${(rig.bustL.y + 2).toFixed(1)}" rx="7.2" ry="10.2" fill="none" stroke="${paper}" stroke-opacity="0.62" stroke-width="0.75" stroke-dasharray="2.5 2"/>
          <path d="M${midX.toFixed(1)} ${(rig.bustL.y - 6).toFixed(1)} Q${(midX + 5).toFixed(1)} ${(rig.bustL.y + 2).toFixed(1)} ${midX.toFixed(1)} ${(rig.bustL.y + 10).toFixed(1)} Q${(midX - 5).toFixed(1)} ${(rig.bustL.y + 2).toFixed(1)} ${midX.toFixed(1)} ${(rig.bustL.y - 6).toFixed(1)} Z" fill="${gold}" fill-opacity="0.68"/>
          <path d="${bodicePath}" fill="url(#${escapeXml(ids.sideShadowGrad)})"/>
        </g>

        <!-- 3. 藕粉羽绒泡泡袖（无缝覆盖双肩） -->
        <g>
          <path d="${featherL}" fill="url(#${escapeXml(ids.featherGrad)})" stroke="${escapeXml(palette.furShadow)}" stroke-width="${(inkWidth * 0.5).toFixed(2)}" stroke-linejoin="round"/>
          <g clip-path="url(#${escapeXml(featherClipL)})">
            ${buildFeatherStrokes(sL.x, sL.y, rig.elbowL.x, rig.elbowL.y, -1, paper)}
            ${buildFeatherStrokes(sL.x + 2, sL.y + 4, rig.elbowL.x, rig.elbowL.y, -1, escapeXml(palette.furShadow))}
          </g>
        </g>
        <g>
          <path d="${featherR}" fill="url(#${escapeXml(ids.featherGrad)})" stroke="${escapeXml(palette.furShadow)}" stroke-width="${(inkWidth * 0.5).toFixed(2)}" stroke-linejoin="round"/>
          <g clip-path="url(#${escapeXml(featherClipR)})">
            ${buildFeatherStrokes(sR.x, sR.y, rig.elbowR.x, rig.elbowR.y, 1, paper)}
            ${buildFeatherStrokes(sR.x - 2, sR.y + 4, rig.elbowR.x, rig.elbowR.y, 1, escapeXml(palette.furShadow))}
          </g>
        </g>
      </g>
    `,
  };
};
