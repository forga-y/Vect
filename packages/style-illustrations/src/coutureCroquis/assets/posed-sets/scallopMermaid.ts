import { escapeXml } from '@vectorkit/vector-core';
import { registerClip } from '../patterns/defs';
import type { OutfitRenderContext, PosedOutfitRenderer } from '../../types';

/**
 * 造型三：扇贝折纸云领 · 云纹鱼尾拖尾（参考手绘右二款）
 * 核心工艺：
 * - 后层（back）绘制大幅不对称放射折纸扇贝大领与向右飞扬的冰蓝百褶丝绸拖尾；
 * - 露肩象牙抹胸精准咬合一体化无接缝白模双肩与锁骨（零接缝线）；
 * - 鱼尾长裙铺满四叶黑白云纹，搭配统一左上光源侧阴影与锐利折痕线。
 */
export const renderScallopMermaid: PosedOutfitRenderer = (ctx: OutfitRenderContext) => {
  const { rig, palette, defs, ids, inkWidth, fineWidth } = ctx;
  const sw = inkWidth.toFixed(2);
  const fine = fineWidth.toFixed(2);
  const ink = escapeXml(palette.ink);

  const sL = rig.shoulderL;
  const sR = rig.shoulderR;
  const wL = rig.waistL;
  const wR = rig.waistR;
  const hL = rig.hipL;
  const hR = rig.hipR;
  const midX = (hL.x + hR.x) * 0.5;
  const headX = rig.headCx;
  const headY = rig.headCy;

  // 后层：戏剧性扇贝折纸大领（环绕头部与双肩后侧）
  const fanPath = [
    `M${(sL.x + 8).toFixed(1)} ${(sL.y + 42).toFixed(1)}`,
    `C${(sL.x - 36).toFixed(1)} ${(sL.y + 16).toFixed(1)}, ${(headX - 58).toFixed(1)} ${(headY + 26).toFixed(1)}, ${(headX - 50).toFixed(1)} ${(headY - 22).toFixed(1)}`,
    `C${(headX - 38).toFixed(1)} ${(headY - 52).toFixed(1)}, ${(headX - 10).toFixed(1)} ${(headY - 46).toFixed(1)}, ${(headX + 12).toFixed(1)} ${(headY - 62).toFixed(1)}`,
    `C${(headX + 42).toFixed(1)} ${(headY - 76).toFixed(1)}, ${(headX + 68).toFixed(1)} ${(headY - 58).toFixed(1)}, ${(headX + 86).toFixed(1)} ${(headY - 38).toFixed(1)}`,
    `C${(headX + 76).toFixed(1)} ${(headY - 26).toFixed(1)}, ${(headX + 88).toFixed(1)} ${(headY - 8).toFixed(1)}, ${(headX + 78).toFixed(1)} ${(headY + 8).toFixed(1)}`,
    `C${(headX + 68).toFixed(1)} ${(headY + 26).toFixed(1)}, ${(sR.x + 28).toFixed(1)} ${(sR.y + 22).toFixed(1)}, ${(sR.x - 4).toFixed(1)} ${(sR.y + 38).toFixed(1)} Z`,
  ].join(' ');
  const fanClip = registerClip(defs, 'cq-scallop-fan-clip', fanPath);

  const fanRibs = Array.from({ length: 13 }, (_, i) => {
    const angle = -2.65 + (i / 12) * 2.95;
    const tx = headX + 8 + Math.cos(angle) * 95;
    const ty = headY + 18 + Math.sin(angle) * 92;
    const sx = headX - 6 + (i - 6) * 4.5;
    const sy = rig.bustL.y + 10;
    const cx = (sx + tx) * 0.5 + (i < 6 ? -12 : 14);
    const cy = (sy + ty) * 0.5 - 8;
    const wedge = i % 2 === 1
      ? `<path d="M${sx.toFixed(1)} ${sy.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)} L${(tx + 9).toFixed(1)} ${(ty + 4).toFixed(1)} Z" fill="${ink}" fill-opacity="0.06"/>`
      : '';
    return `${wedge}<path d="M${sx.toFixed(1)} ${sy.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}" fill="none" stroke="${ink}" stroke-opacity="0.52" stroke-width="${(inkWidth * 0.36).toFixed(2)}"/>`;
  }).join('');

  // 后层：向右飞扬的冰蓝放射百褶鱼尾拖尾
  const trainStartY = rig.kneeR.y - 44;
  const trainHemY = rig.hemY + 6;
  const trainTipX = midX + 160;
  const trainTipY = trainHemY - 82;
  const trainPath = [
    `M${(hR.x - 4).toFixed(1)} ${trainStartY.toFixed(1)}`,
    `C${(hR.x + 56).toFixed(1)} ${(trainStartY + 12).toFixed(1)}, ${(trainTipX - 38).toFixed(1)} ${(trainTipY - 12).toFixed(1)}, ${(trainTipX - 24).toFixed(1)} ${(trainTipY - 46).toFixed(1)}`,
    `C${(trainTipX - 18).toFixed(1)} ${(trainTipY - 18).toFixed(1)}, ${(trainTipX + 2).toFixed(1)} ${(trainTipY - 14).toFixed(1)}, ${(trainTipX - 6).toFixed(1)} ${(trainTipY + 16).toFixed(1)}`,
    `C${(trainTipX + 2).toFixed(1)} ${(trainTipY + 34).toFixed(1)}, ${(trainTipX + 14).toFixed(1)} ${(trainHemY - 22).toFixed(1)}, ${(trainTipX + 16).toFixed(1)} ${(trainHemY - 12).toFixed(1)}`,
    `C${(trainTipX - 26).toFixed(1)} ${(trainHemY - 4).toFixed(1)}, ${(midX + 68).toFixed(1)} ${(trainHemY + 16).toFixed(1)}, ${(midX + 16).toFixed(1)} ${(trainHemY + 12).toFixed(1)}`,
    `L${(midX - 12).toFixed(1)} ${(trainHemY + 4).toFixed(1)} Z`,
  ].join(' ');
  const trainClip = registerClip(defs, 'cq-mermaid-train-clip', trainPath);

  const trainPleats = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8;
    const tx = midX + 46 + t * 124;
    const ty = trainHemY + 8 - Math.sin(t * Math.PI * 0.9) * 112;
    const shade = i % 2 === 0
      ? `<path d="M${(hR.x + 2).toFixed(1)} ${(trainStartY + 16).toFixed(1)} L${(tx - 6).toFixed(1)} ${(ty + 10).toFixed(1)} L${(tx + 8).toFixed(1)} ${ty.toFixed(1)} Z" fill="${ink}" fill-opacity="0.09"/>`
      : '';
    return `${shade}<path d="M${(hR.x + 2).toFixed(1)} ${(trainStartY + 14).toFixed(1)} Q${((hR.x + tx) * 0.5).toFixed(1)} ${((trainStartY + ty) * 0.5 + 14).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}" fill="none" stroke="${ink}" stroke-opacity="0.62" stroke-width="${(inkWidth * 0.42).toFixed(2)}"/>`;
  }).join('');

  // 前层：象牙雕塑露肩抹胸（贴合无接缝白模双臂与胸廓）
  const bodiceTopY = rig.bustL.y - 6;
  const bodicePath = [
    `M${(rig.bustL.x - 10).toFixed(1)} ${bodiceTopY.toFixed(1)}`,
    `Q${rig.neckBase.x.toFixed(1)} ${(bodiceTopY + 5).toFixed(1)} ${(rig.bustR.x + 10).toFixed(1)} ${(bodiceTopY - 2).toFixed(1)}`,
    `C${(rig.bustR.x + 8).toFixed(1)} ${(wR.y - 10).toFixed(1)}, ${(wR.x + 3).toFixed(1)} ${(wR.y - 2).toFixed(1)}, ${wR.x.toFixed(1)} ${(wR.y + 4).toFixed(1)}`,
    `Q${((wL.x + wR.x) * 0.5).toFixed(1)} ${(wL.y - 4).toFixed(1)} ${wL.x.toFixed(1)} ${(wL.y + 8).toFixed(1)}`,
    `C${(wL.x - 3).toFixed(1)} ${(wL.y - 2).toFixed(1)}, ${(rig.bustL.x - 8).toFixed(1)} ${(wL.y - 10).toFixed(1)}, ${(rig.bustL.x - 10).toFixed(1)} ${bodiceTopY.toFixed(1)} Z`,
  ].join(' ');

  // 左侧缠绕于胸前汇聚至腰侧的折纸披片
  const sashPath = [
    `M${(sL.x + 6).toFixed(1)} ${(sL.y + 38).toFixed(1)}`,
    `Q${(rig.bustL.x - 18).toFixed(1)} ${(sL.y + 18).toFixed(1)} ${(sL.x + 18).toFixed(1)} ${(sL.y + 16).toFixed(1)}`,
    `Q${rig.neckBase.x.toFixed(1)} ${(rig.bustL.y + 2).toFixed(1)} ${(rig.bustR.x + 4).toFixed(1)} ${(wR.y - 2).toFixed(1)}`,
    `L${(wR.x - 4).toFixed(1)} ${(wR.y + 5).toFixed(1)}`,
    `Q${(rig.bustL.x - 2).toFixed(1)} ${(rig.bustL.y + 14).toFixed(1)} ${(sL.x + 6).toFixed(1)} ${(sL.y + 38).toFixed(1)} Z`,
  ].join(' ');

  // 前层：四叶黑白云纹紧身鱼尾裙身
  const hemY = rig.hemY + 4;
  const mermaidL = midX - 52 + rig.sway * 0.4;
  const mermaidR = midX + 38 + rig.sway * 0.4;
  const mermaidPath = [
    `M${(wL.x - 1).toFixed(1)} ${(wL.y + 6).toFixed(1)}`,
    `Q${((wL.x + wR.x) * 0.5).toFixed(1)} ${(wL.y - 5).toFixed(1)} ${(wR.x + 1).toFixed(1)} ${(wR.y + 3).toFixed(1)}`,
    `C${(hR.x + 11).toFixed(1)} ${(hR.y - 4).toFixed(1)}, ${(hR.x + 12).toFixed(1)} ${(hR.y + 32).toFixed(1)}, ${(rig.kneeR.x + 3).toFixed(1)} ${(rig.kneeR.y + 8).toFixed(1)}`,
    `C${(rig.kneeR.x + 12).toFixed(1)} ${(rig.kneeR.y + 56).toFixed(1)}, ${(mermaidR - 4).toFixed(1)} ${(hemY - 22).toFixed(1)}, ${mermaidR.toFixed(1)} ${hemY.toFixed(1)}`,
    `Q${(midX - 8).toFixed(1)} ${(hemY + 14).toFixed(1)} ${mermaidL.toFixed(1)} ${(hemY + 2).toFixed(1)}`,
    `C${(mermaidL + 10).toFixed(1)} ${(hemY - 40).toFixed(1)}, ${(rig.kneeL.x - 24).toFixed(1)} ${(rig.kneeL.y + 12).toFixed(1)}, ${(hL.x - 12).toFixed(1)} ${(hL.y + 16).toFixed(1)}`,
    `C${(hL.x - 12).toFixed(1)} ${(hL.y - 14).toFixed(1)}, ${(wL.x - 6).toFixed(1)} ${(wL.y + 18).toFixed(1)}, ${(wL.x - 1).toFixed(1)} ${(wL.y + 6).toFixed(1)} Z`,
  ].join(' ');
  const mermaidClip = registerClip(defs, 'cq-mermaid-body-clip', mermaidPath);

  return {
    back: `
      <g id="outfit-scallop-mermaid-back">
        <!-- 1. 冰蓝放射百褶拖尾 -->
        <path d="${trainPath}" fill="url(#${escapeXml(ids.accentGrad)})" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <g clip-path="url(#${escapeXml(trainClip)})">
          ${trainPleats}
          <path d="${trainPath}" fill="url(#${escapeXml(ids.sideShadowGrad)})"/>
        </g>

        <!-- 2. 折纸扇贝大领 -->
        <path d="${fanPath}" fill="url(#${escapeXml(ids.primaryGrad)})" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <g clip-path="url(#${escapeXml(fanClip)})">
          ${fanRibs}
          <path d="${fanPath}" fill="url(#${escapeXml(ids.sideShadowGrad)})"/>
        </g>
      </g>
    `,
    front: `
      <g id="outfit-scallop-mermaid-front">
        <!-- 3. 象牙抹胸上身 -->
        <path d="${bodicePath}" fill="url(#${escapeXml(ids.bodiceGrad)})" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- 左侧缠绕披肩收褶 -->
        <path d="${sashPath}" fill="url(#${escapeXml(ids.primaryGrad)})" stroke="${ink}" stroke-width="${fine}" stroke-linejoin="round"/>
        <path d="M${(sL.x + 12).toFixed(1)} ${(sL.y + 26).toFixed(1)} Q${rig.neckBase.x.toFixed(1)} ${(rig.bustL.y + 6).toFixed(1)} ${(wR.x - 2).toFixed(1)} ${(wR.y + 1).toFixed(1)}" fill="none" stroke="${ink}" stroke-opacity="0.28" stroke-width="0.75"/>

        <!-- 4. 四叶云纹修身鱼尾长裙 -->
        <path d="${mermaidPath}" fill="url(#${escapeXml(ids.quatrefoilInk)})" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <g clip-path="url(#${escapeXml(mermaidClip)})">
          <path d="${mermaidPath}" fill="url(#${escapeXml(ids.sideShadowGrad)})"/>
        </g>
      </g>
    `,
  };
};
