import { escapeXml } from '@vectorkit/vector-core';
import { registerClip } from '../patterns/defs';
import type { OutfitRenderContext, PosedOutfitRenderer } from '../../types';

/**
 * 造型一：玄帽云肩 · 织锦披肩马面裙（参考手绘最左款）
 * 核心工艺：
 * - 玄黑扇贝云肩无缝包覆颈根与双肩，领口衔接对襟暗红盘扣；
 * - 奶油织金披肩裁切路径（clipPath）内绘仙鹤、墨松、晕染牡丹与淡藕荷中襟；
 * - 深咖马面围裙内嵌金线拱边，下承红格放射百褶裙与统一左上光源侧阴影。
 */
export const renderCloudCapeMamian: PosedOutfitRenderer = (ctx: OutfitRenderContext) => {
  const { rig, palette, defs, ids, inkWidth, fineWidth } = ctx;
  const sw = inkWidth.toFixed(2);
  const fine = fineWidth.toFixed(2);
  const ink = escapeXml(palette.ink);
  const gold = escapeXml(palette.gold);
  const accent = escapeXml(palette.accent);
  const paper = escapeXml(palette.paperStops[0]);

  const nb = rig.neckBase;
  const sL = rig.shoulderL;
  const sR = rig.shoulderR;
  const wL = rig.waistL;
  const wR = rig.waistR;
  const hL = rig.hipL;
  const hR = rig.hipR;
  const sway = rig.sway;
  const midX = (hL.x + hR.x) * 0.5;

  // 披肩主轮廓：贴合双肩弧线并自然垂落过肘（遮蔽双臂，袖手端庄）
  const capeHemY = (rig.elbowL.y + rig.elbowR.y) * 0.5 + 32;
  const capeOuterL = sL.x - 36;
  const capeOuterR = sR.x + 36;
  const capePath = [
    `M${(nb.x - 12.5).toFixed(1)} ${(nb.y - 3).toFixed(1)}`,
    `Q${(sL.x + 12).toFixed(1)} ${(sL.y - 5.5).toFixed(1)} ${(sL.x - 13).toFixed(1)} ${(sL.y + 13).toFixed(1)}`,
    `C${(sL.x - 24).toFixed(1)} ${(sL.y + 44).toFixed(1)}, ${(capeOuterL + 4).toFixed(1)} ${(capeHemY - 22).toFixed(1)}, ${capeOuterL.toFixed(1)} ${(capeHemY - 6).toFixed(1)}`,
    `Q${(midX - 38).toFixed(1)} ${(capeHemY + 18).toFixed(1)} ${midX.toFixed(1)} ${(capeHemY + 12).toFixed(1)}`,
    `Q${(midX + 38).toFixed(1)} ${(capeHemY + 18).toFixed(1)} ${capeOuterR.toFixed(1)} ${(capeHemY - 8).toFixed(1)}`,
    `C${(capeOuterR - 4).toFixed(1)} ${(capeHemY - 24).toFixed(1)}, ${(sR.x + 24).toFixed(1)} ${(sR.y + 44).toFixed(1)}, ${(sR.x + 13).toFixed(1)} ${(sR.y + 13).toFixed(1)}`,
    `Q${(sR.x - 12).toFixed(1)} ${(sR.y - 5.5).toFixed(1)} ${(nb.x + 12.5).toFixed(1)} ${(nb.y - 3).toFixed(1)} Z`,
  ].join(' ');
  const capeClip = registerClip(defs, 'cq-cloud-cape-clip', capePath);

  // 玄黑云肩（两片弧形翼领紧抱肩线，零拼接缝）
  const shawlY = nb.y + 38;
  const shawlPath = [
    `M${(nb.x - 11.5).toFixed(1)} ${(nb.y - 5).toFixed(1)}`,
    `Q${(sL.x + 11).toFixed(1)} ${(sL.y - 6.5).toFixed(1)} ${(sL.x - 13).toFixed(1)} ${(sL.y + 13).toFixed(1)}`,
    `Q${(sL.x - 16).toFixed(1)} ${(shawlY - 6).toFixed(1)} ${(sL.x - 24).toFixed(1)} ${(shawlY + 5).toFixed(1)}`,
    `C${(sL.x - 6).toFixed(1)} ${(shawlY + 16).toFixed(1)}, ${(nb.x - 20).toFixed(1)} ${(shawlY + 10).toFixed(1)}, ${nb.x.toFixed(1)} ${(shawlY + 2).toFixed(1)}`,
    `C${(nb.x + 20).toFixed(1)} ${(shawlY + 10).toFixed(1)}, ${(sR.x + 6).toFixed(1)} ${(shawlY + 16).toFixed(1)}, ${(sR.x + 24).toFixed(1)} ${(shawlY + 5).toFixed(1)}`,
    `Q${(sR.x + 16).toFixed(1)} ${(shawlY - 6).toFixed(1)} ${(sR.x + 13).toFixed(1)} ${(sR.y + 13).toFixed(1)}`,
    `Q${(sR.x - 11).toFixed(1)} ${(sR.y - 6.5).toFixed(1)} ${(nb.x + 11.5).toFixed(1)} ${(nb.y - 5).toFixed(1)} Z`,
  ].join(' ');

  // 纤细立领（直接衔于颈根，与玄黑云肩同色系金边滚边）
  const collarTopY = nb.y - 17;
  const collarPath = [
    `M${(nb.x - 8.6).toFixed(1)} ${collarTopY.toFixed(1)}`,
    `Q${nb.x.toFixed(1)} ${(collarTopY + 3).toFixed(1)} ${(nb.x + 8.6).toFixed(1)} ${collarTopY.toFixed(1)}`,
    `L${(nb.x + 11.5).toFixed(1)} ${(nb.y - 1).toFixed(1)}`,
    `Q${nb.x.toFixed(1)} ${(nb.y + 6).toFixed(1)} ${(nb.x - 11.5).toFixed(1)} ${(nb.y - 1).toFixed(1)} Z`,
  ].join(' ');

  // 淡藕荷中襟对襟饰条（自喉结盘扣垂至披肩下摆）
  const placketPath = [
    `M${(nb.x - 4.5).toFixed(1)} ${(nb.y + 1).toFixed(1)}`,
    `Q${(nb.x - 8.5).toFixed(1)} ${(shawlY + 26).toFixed(1)} ${(midX - 9).toFixed(1)} ${(capeHemY + 13).toFixed(1)}`,
    `L${(midX + 9).toFixed(1)} ${(capeHemY + 13).toFixed(1)}`,
    `Q${(nb.x + 8.5).toFixed(1)} ${(shawlY + 26).toFixed(1)} ${(nb.x + 4.5).toFixed(1)} ${(nb.y + 1).toFixed(1)} Z`,
  ].join(' ');

  // 下半身红格百褶长裙
  const skirtTopY = capeHemY - 8;
  const skirtHemY = rig.hemY + 4;
  const skirtHemL = midX - 72 + sway * 0.5;
  const skirtHemR = midX + 74 + sway * 0.5;
  const skirtPath = [
    `M${(wL.x - 18).toFixed(1)} ${skirtTopY.toFixed(1)}`,
    `C${(hL.x - 22).toFixed(1)} ${(hL.y + 42).toFixed(1)}, ${(skirtHemL + 12).toFixed(1)} ${(skirtHemY - 76).toFixed(1)}, ${skirtHemL.toFixed(1)} ${skirtHemY.toFixed(1)}`,
    `Q${(midX - 28).toFixed(1)} ${(skirtHemY + 11).toFixed(1)} ${(midX + 4).toFixed(1)} ${(skirtHemY + 6).toFixed(1)}`,
    `Q${(midX + 40).toFixed(1)} ${(skirtHemY + 12).toFixed(1)} ${skirtHemR.toFixed(1)} ${(skirtHemY - 2).toFixed(1)}`,
    `C${(skirtHemR - 10).toFixed(1)} ${(skirtHemY - 76).toFixed(1)}, ${(hR.x + 22).toFixed(1)} ${(hR.y + 42).toFixed(1)}, ${(wR.x + 18).toFixed(1)} ${skirtTopY.toFixed(1)} Z`,
  ].join(' ');
  const skirtClip = registerClip(defs, 'cq-mamian-skirt-clip', skirtPath);

  // 深咖马面围裙（上接披肩下摆，下缘做弧形金线滚边）
  const apronHemY = rig.kneeL.y + 12;
  const apronL = midX - 42 + sway * 0.35;
  const apronR = midX + 44 + sway * 0.35;
  const apronPath = [
    `M${(wL.x - 18).toFixed(1)} ${skirtTopY.toFixed(1)}`,
    `C${(hL.x - 18).toFixed(1)} ${(hL.y + 30).toFixed(1)}, ${(apronL - 4).toFixed(1)} ${(apronHemY - 24).toFixed(1)}, ${apronL.toFixed(1)} ${apronHemY.toFixed(1)}`,
    `Q${(apronL + 10).toFixed(1)} ${(apronHemY + 16).toFixed(1)} ${midX.toFixed(1)} ${(apronHemY + 12).toFixed(1)}`,
    `Q${(apronR - 10).toFixed(1)} ${(apronHemY + 16).toFixed(1)} ${apronR.toFixed(1)} ${(apronHemY - 2).toFixed(1)}`,
    `C${(apronR + 4).toFixed(1)} ${(apronHemY - 26).toFixed(1)}, ${(hR.x + 18).toFixed(1)} ${(hR.y + 30).toFixed(1)}, ${(wR.x + 18).toFixed(1)} ${skirtTopY.toFixed(1)} Z`,
  ].join(' ');
  const apronClip = registerClip(defs, 'cq-mamian-apron-clip', apronPath);

  // 红格裙放射状褶线
  const pleats = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    const x1 = wL.x - 12 + t * (wR.x - wL.x + 24);
    const x2 = skirtHemL + 6 + t * (skirtHemR - skirtHemL - 12);
    const shadeW = i % 2 === 0 ? 5.5 : 0;
    const wedge = shadeW
      ? `<path d="M${x1.toFixed(1)} ${apronHemY.toFixed(1)} L${(x2 - shadeW * 0.5).toFixed(1)} ${(skirtHemY + 10).toFixed(1)} L${(x2 + shadeW * 0.5).toFixed(1)} ${(skirtHemY + 10).toFixed(1)} Z" fill="${ink}" fill-opacity="0.06"/>`
      : '';
    return `${wedge}<line x1="${x1.toFixed(1)}" y1="${(apronHemY - 12).toFixed(1)}" x2="${x2.toFixed(1)}" y2="${(skirtHemY + 8).toFixed(1)}" stroke="${ink}" stroke-opacity="0.46" stroke-width="${(inkWidth * 0.36).toFixed(2)}"/>`;
  }).join('');

  // 披肩内部手绘仙鹤 + 墨松 + 晕染牡丹
  const capeDetails = `
    <g clip-path="url(#${escapeXml(capeClip)})">
      <rect x="${(capeOuterL - 10).toFixed(1)}" y="${(nb.y - 8).toFixed(1)}" width="${(capeOuterR - capeOuterL + 20).toFixed(1)}" height="${(capeHemY - nb.y + 34).toFixed(1)}" fill="url(#${escapeXml(ids.craneCloud)})" fill-opacity="0.58"/>
      <!-- 右侧苍松枝叶 -->
      <path d="M${(sR.x + 28).toFixed(1)} ${(shawlY + 42).toFixed(1)} Q${(sR.x + 6).toFixed(1)} ${(shawlY + 28).toFixed(1)} ${(midX + 20).toFixed(1)} ${(shawlY + 34).toFixed(1)}" fill="none" stroke="#364226" stroke-opacity="0.72" stroke-width="1.6" stroke-linecap="round"/>
      <ellipse cx="${(sR.x + 12).toFixed(1)}" cy="${(shawlY + 26).toFixed(1)}" rx="14" ry="5" transform="rotate(-12 ${(sR.x + 12).toFixed(1)} ${(shawlY + 26).toFixed(1)})" fill="#4f6b32" fill-opacity="0.48"/>
      <ellipse cx="${(midX + 26).toFixed(1)}" cy="${(shawlY + 31).toFixed(1)}" rx="11" ry="4" transform="rotate(8 ${(midX + 26).toFixed(1)} ${(shawlY + 31).toFixed(1)})" fill="#3f5926" fill-opacity="0.45"/>
      <!-- 左下飞翔白鹤剪影 -->
      <g transform="translate(${(sL.x - 16).toFixed(1)} ${(capeHemY - 36).toFixed(1)}) rotate(-16)">
        <path d="M0 0 C8 -10, 22 -14, 34 -4 C24 2, 12 4, 0 0 Z" fill="${paper}" stroke="${ink}" stroke-width="0.75"/>
        <path d="M18 -5 C20 -18, 30 -24, 36 -18 C30 -12, 26 -7, 22 -3" fill="${paper}" stroke="${ink}" stroke-width="0.7"/>
        <path d="M32 -3 L44 -6" stroke="${ink}" stroke-width="0.9" stroke-linecap="round"/>
        <circle cx="34" cy="-5" r="1.2" fill="${accent}"/>
      </g>
      <!-- 右下盛开淡粉牡丹 -->
      <g transform="translate(${(sR.x + 14).toFixed(1)} ${(capeHemY - 26).toFixed(1)})">
        <circle cx="0" cy="0" r="12" fill="${escapeXml(palette.blossomTone)}" fill-opacity="0.32"/>
        <circle cx="-6" cy="-4" r="7" fill="${escapeXml(palette.blossomTone)}" fill-opacity="0.42"/>
        <circle cx="7" cy="-2" r="6.5" fill="${escapeXml(palette.blossomTone)}" fill-opacity="0.38"/>
        <circle cx="1" cy="5" r="6" fill="${escapeXml(palette.blossomTone)}" fill-opacity="0.36"/>
        <circle cx="0" cy="0" r="2.6" fill="#fef08a" fill-opacity="0.85"/>
      </g>
      <path d="M${(sL.x - 24).toFixed(1)} ${(shawlY + 34).toFixed(1)} Q${(sL.x - 6).toFixed(1)} ${(shawlY + 54).toFixed(1)} ${(midX - 24).toFixed(1)} ${(shawlY + 46).toFixed(1)}" fill="none" stroke="${gold}" stroke-opacity="0.55" stroke-width="0.85"/>
      <!-- 右下角披肩体积暗部 -->
      <path d="${capePath}" fill="url(#${escapeXml(ids.sideShadowGrad)})"/>
    </g>
  `;

  return {
    back: `
      <g id="outfit-cloud-cape-back">
        <!-- 披肩后衬柔阴影 -->
        <path d="M${(capeOuterL - 2).toFixed(1)} ${(capeHemY - 4).toFixed(1)} Q${midX.toFixed(1)} ${(capeHemY + 26).toFixed(1)} ${(capeOuterR + 2).toFixed(1)} ${(capeHemY - 6).toFixed(1)} L${(wR.x + 18).toFixed(1)} ${(skirtTopY + 12).toFixed(1)} L${(wL.x - 18).toFixed(1)} ${(skirtTopY + 12).toFixed(1)} Z" fill="${ink}" fill-opacity="0.12"/>
      </g>
    `,
    front: `
      <g id="outfit-cloud-cape-mamian">
        <!-- 1. 红格放射百褶下裙 -->
        <path d="${skirtPath}" fill="url(#${escapeXml(ids.crimsonPlaid)})" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <g clip-path="url(#${escapeXml(skirtClip)})">
          ${pleats}
          <path d="${skirtPath}" fill="url(#${escapeXml(ids.sideShadowGrad)})"/>
        </g>

        <!-- 2. 深咖马面围裙与织金弧边 -->
        <path d="${apronPath}" fill="url(#${escapeXml(ids.secondaryGrad)})" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <g clip-path="url(#${escapeXml(apronClip)})">
          <path d="M${(midX - 18).toFixed(1)} ${skirtTopY.toFixed(1)} L${(midX - 24).toFixed(1)} ${(apronHemY + 12).toFixed(1)} L${(midX - 10).toFixed(1)} ${(apronHemY + 12).toFixed(1)} L${(midX - 8).toFixed(1)} ${skirtTopY.toFixed(1)} Z" fill="${paper}" fill-opacity="0.09" filter="url(#${escapeXml(ids.foldBlur)})"/>
          <path d="M${(midX + 14).toFixed(1)} ${skirtTopY.toFixed(1)} L${(midX + 20).toFixed(1)} ${(apronHemY + 12).toFixed(1)} L${(midX + 34).toFixed(1)} ${(apronHemY + 12).toFixed(1)} L${(midX + 26).toFixed(1)} ${skirtTopY.toFixed(1)} Z" fill="${ink}" fill-opacity="0.28" filter="url(#${escapeXml(ids.foldBlur)})"/>
          <path d="M${(apronL + 4).toFixed(1)} ${(apronHemY - 8).toFixed(1)} Q${midX.toFixed(1)} ${(apronHemY + 8).toFixed(1)} ${(apronR - 4).toFixed(1)} ${(apronHemY - 10).toFixed(1)}" fill="none" stroke="${gold}" stroke-opacity="0.62" stroke-width="1.35" stroke-dasharray="4 2.5"/>
          <path d="${apronPath}" fill="url(#${escapeXml(ids.sideShadowGrad)})"/>
        </g>

        <!-- 3. 奶油织金仙鹤披肩 -->
        <path d="${capePath}" fill="url(#${escapeXml(ids.primaryGrad)})" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${capeDetails}

        <!-- 4. 对襟淡藕荷前襟饰条 -->
        <path d="${placketPath}" fill="url(#${escapeXml(ids.bodiceGrad)})" stroke="${ink}" stroke-width="${fine}" stroke-linejoin="round"/>
        <line x1="${midX.toFixed(1)}" y1="${(nb.y + 4).toFixed(1)}" x2="${midX.toFixed(1)}" y2="${(capeHemY + 12).toFixed(1)}" stroke="${ink}" stroke-opacity="0.22" stroke-width="0.65"/>

        <!-- 5. 纤细金边玄立领 + 扇贝玄黑云肩 -->
        <path d="${collarPath}" fill="${ink}" stroke="${ink}" stroke-width="${fine}" stroke-linejoin="round"/>
        <path d="M${(nb.x - 8).toFixed(1)} ${(collarTopY + 3).toFixed(1)} Q${nb.x.toFixed(1)} ${(collarTopY + 6).toFixed(1)} ${(nb.x + 8).toFixed(1)} ${(collarTopY + 3).toFixed(1)}" fill="none" stroke="${gold}" stroke-width="0.9"/>
        <path d="${shawlPath}" fill="${ink}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M${(sL.x - 10).toFixed(1)} ${(sL.y + 18).toFixed(1)} Q${(nb.x - 18).toFixed(1)} ${(shawlY + 8).toFixed(1)} ${(nb.x - 2).toFixed(1)} ${(shawlY - 2).toFixed(1)}" fill="none" stroke="${paper}" stroke-opacity="0.16" stroke-width="1.2" stroke-linecap="round"/>

        <!-- 领口暗红盘扣结与流苏 -->
        <circle cx="${nb.x.toFixed(1)}" cy="${(nb.y + 1.5).toFixed(1)}" r="2.8" fill="${accent}" stroke="${gold}" stroke-width="0.7"/>
        <path d="M${nb.x.toFixed(1)} ${(nb.y + 4).toFixed(1)} Q${(nb.x - 3).toFixed(1)} ${(nb.y + 11).toFixed(1)} ${(nb.x - 4.5).toFixed(1)} ${(nb.y + 15).toFixed(1)} M${nb.x.toFixed(1)} ${(nb.y + 4).toFixed(1)} Q${(nb.x + 3).toFixed(1)} ${(nb.y + 11).toFixed(1)} ${(nb.x + 4.5).toFixed(1)} ${(nb.y + 15).toFixed(1)}" fill="none" stroke="${accent}" stroke-width="1.1" stroke-linecap="round"/>
      </g>
    `,
  };
};
