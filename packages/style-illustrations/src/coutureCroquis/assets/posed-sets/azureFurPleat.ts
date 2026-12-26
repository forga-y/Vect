import { escapeXml } from '@vectorkit/vector-core';
import { registerClip } from '../patterns/defs';
import type { OutfitRenderContext, PosedOutfitRenderer } from '../../types';

/**
 * 造型二：霁蓝皮草翻领大衣 · 放射百褶（参考手绘左二款）
 * 核心工艺：
 * - 多层次锯齿羽簇绘制白狐毛翻领与袖口，底层铺 furShadow 冷灰阴影营造蓬松体积；
 * - 霁蓝碎花织锦茧型大衣无缝包覆双肩与大臂，前襟微敞露纤细颈饰与织金马面裙门；
 * - 象牙放射状刀褶裙配交替明暗楔形面与统一左上光源侧阴影。
 */
function buildFurTuftBand(
  points: Array<{ x: number; y: number }>,
  thickness: number,
  seedOffset = 0
): string {
  const upper: string[] = [];
  const lower: string[] = [];
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const spikeOut = thickness * (0.55 + ((i * 7 + seedOffset) % 3) * 0.2);
    const spikeIn = thickness * (0.45 + ((i * 5 + seedOffset) % 3) * 0.16);
    upper.push(`${(p.x + nx * spikeOut).toFixed(1)} ${(p.y + ny * spikeOut).toFixed(1)}`);
    lower.unshift(`${(p.x - nx * spikeIn).toFixed(1)} ${(p.y - ny * spikeIn).toFixed(1)}`);
  }
  return `M${upper.join(' L')} L${lower.join(' L')} Z`;
}

export const renderAzureFurPleat: PosedOutfitRenderer = (ctx: OutfitRenderContext) => {
  const { rig, palette, defs, ids, inkWidth, fineWidth } = ctx;
  const sw = inkWidth.toFixed(2);
  const fine = fineWidth.toFixed(2);
  const ink = escapeXml(palette.ink);
  const gold = escapeXml(palette.gold);
  const furBase = escapeXml(palette.furBase);
  const furShadow = escapeXml(palette.furShadow);

  const nb = rig.neckBase;
  const sL = rig.shoulderL;
  const sR = rig.shoulderR;
  const wL = rig.waistL;
  const wR = rig.waistR;
  const hL = rig.hipL;
  const hR = rig.hipR;
  const midX = (hL.x + hR.x) * 0.5;
  const sway = rig.sway;

  // 放射百褶象牙长裙
  const skirtTopY = rig.bustL.y + 4;
  const skirtHemY = rig.hemY + 4;
  const skirtHemL = midX - 66 + sway * 0.45;
  const skirtHemR = midX + 68 + sway * 0.45;
  const skirtPath = [
    `M${(wL.x - 10).toFixed(1)} ${skirtTopY.toFixed(1)}`,
    `L${(wR.x + 10).toFixed(1)} ${skirtTopY.toFixed(1)}`,
    `C${(hR.x + 18).toFixed(1)} ${(hR.y + 42).toFixed(1)}, ${(skirtHemR - 8).toFixed(1)} ${(skirtHemY - 78).toFixed(1)}, ${skirtHemR.toFixed(1)} ${skirtHemY.toFixed(1)}`,
    `Q${(midX + 26).toFixed(1)} ${(skirtHemY + 12).toFixed(1)} ${midX.toFixed(1)} ${(skirtHemY + 7).toFixed(1)}`,
    `Q${(midX - 28).toFixed(1)} ${(skirtHemY + 12).toFixed(1)} ${skirtHemL.toFixed(1)} ${(skirtHemY - 1).toFixed(1)}`,
    `C${(skirtHemL + 10).toFixed(1)} ${(skirtHemY - 78).toFixed(1)}, ${(hL.x - 18).toFixed(1)} ${(hL.y + 42).toFixed(1)}, ${(wL.x - 10).toFixed(1)} ${skirtTopY.toFixed(1)} Z`,
  ].join(' ');
  const skirtClip = registerClip(defs, 'cq-azure-skirt-clip', skirtPath);

  // 中央宝蓝织金马面裙门
  const panelTopY = rig.waistL.y + 8;
  const panelHemY = skirtHemY - 26;
  const panelPath = [
    `M${(midX - 16).toFixed(1)} ${panelTopY.toFixed(1)}`,
    `L${(midX + 16).toFixed(1)} ${panelTopY.toFixed(1)}`,
    `L${(midX + 24).toFixed(1)} ${(panelHemY - 10).toFixed(1)}`,
    `L${midX.toFixed(1)} ${(panelHemY + 10).toFixed(1)}`,
    `L${(midX - 24).toFixed(1)} ${(panelHemY - 10).toFixed(1)} Z`,
  ].join(' ');

  // 放射状象牙刀褶（交替光影楔形 + 柔和墨线）
  const pleats = Array.from({ length: 16 }, (_, i) => {
    const t = i / 15;
    const x1 = wL.x - 6 + t * (wR.x - wL.x + 12);
    const x2 = skirtHemL + 5 + t * (skirtHemR - skirtHemL - 10);
    const shadow = i % 2 === 1
      ? `<path d="M${x1.toFixed(1)} ${hL.y.toFixed(1)} L${(x2 - 4).toFixed(1)} ${(skirtHemY + 8).toFixed(1)} L${(x2 + 4).toFixed(1)} ${(skirtHemY + 8).toFixed(1)} Z" fill="${ink}" fill-opacity="0.08"/>`
      : '';
    return `${shadow}<line x1="${x1.toFixed(1)}" y1="${hL.y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${(skirtHemY + 7).toFixed(1)}" stroke="${ink}" stroke-opacity="0.56" stroke-width="${(inkWidth * 0.36).toFixed(2)}"/>`;
  }).join('');

  // 霁蓝碎花织锦茧型大衣（左/右两片自然微敞包裹臂膀）
  const coatHemY = rig.kneeL.y - 36;
  const leftCoat = [
    `M${(nb.x - 13.5).toFixed(1)} ${(nb.y - 2).toFixed(1)}`,
    `Q${(sL.x + 11).toFixed(1)} ${(sL.y - 6).toFixed(1)} ${(sL.x - 12).toFixed(1)} ${(sL.y + 13).toFixed(1)}`,
    `C${(rig.elbowL.x - 16).toFixed(1)} ${(rig.elbowL.y - 14).toFixed(1)}, ${(rig.elbowL.x - 10).toFixed(1)} ${(rig.elbowL.y + 20).toFixed(1)}, ${(rig.wristL.x - 5).toFixed(1)} ${(rig.wristL.y - 6).toFixed(1)}`,
    `L${(rig.wristL.x + 16).toFixed(1)} ${(rig.wristL.y - 2).toFixed(1)}`,
    `C${(hL.x - 24).toFixed(1)} ${(hL.y + 16).toFixed(1)}, ${(hL.x - 16).toFixed(1)} ${(coatHemY - 12).toFixed(1)}, ${(midX - 18).toFixed(1)} ${coatHemY.toFixed(1)}`,
    `Q${(midX - 12).toFixed(1)} ${(hL.y + 18).toFixed(1)} ${(midX - 5).toFixed(1)} ${(wL.y + 6).toFixed(1)}`,
    `Q${(nb.x - 12).toFixed(1)} ${(rig.bustL.y - 4).toFixed(1)} ${(nb.x - 13.5).toFixed(1)} ${(nb.y - 2).toFixed(1)} Z`,
  ].join(' ');

  const rightCoat = [
    `M${(nb.x + 13.5).toFixed(1)} ${(nb.y - 2).toFixed(1)}`,
    `Q${(sR.x - 11).toFixed(1)} ${(sR.y - 6).toFixed(1)} ${(sR.x + 12).toFixed(1)} ${(sR.y + 13).toFixed(1)}`,
    `C${(rig.elbowR.x + 16).toFixed(1)} ${(rig.elbowR.y - 12).toFixed(1)}, ${(rig.elbowR.x + 10).toFixed(1)} ${(rig.elbowR.y + 22).toFixed(1)}, ${(rig.wristR.x + 8).toFixed(1)} ${(rig.wristR.y - 2).toFixed(1)}`,
    `L${(rig.wristR.x - 12).toFixed(1)} ${(rig.wristR.y + 2).toFixed(1)}`,
    `C${(hR.x + 24).toFixed(1)} ${(hR.y + 18).toFixed(1)}, ${(hR.x + 16).toFixed(1)} ${(coatHemY - 10).toFixed(1)}, ${(midX + 18).toFixed(1)} ${(coatHemY - 4).toFixed(1)}`,
    `Q${(midX + 12).toFixed(1)} ${(hR.y + 16).toFixed(1)} ${(midX + 5).toFixed(1)} ${(wR.y + 6).toFixed(1)}`,
    `Q${(nb.x + 12).toFixed(1)} ${(rig.bustR.y - 4).toFixed(1)} ${(nb.x + 13.5).toFixed(1)} ${(nb.y - 2).toFixed(1)} Z`,
  ].join(' ');

  const coatCombined = `${leftCoat} ${rightCoat}`;
  const coatClip = registerClip(defs, 'cq-azure-coat-clip', coatCombined);

  // 白狐毛大翻领轨迹
  const collarPointsL = [
    { x: nb.x - 14, y: nb.y + 2 },
    { x: sL.x + 12, y: sL.y + 12 },
    { x: sL.x + 2, y: sL.y + 26 },
    { x: nb.x - 18, y: rig.bustL.y + 22 },
    { x: nb.x - 5, y: wL.y - 2 },
  ];
  const collarPointsR = [
    { x: nb.x + 14, y: nb.y + 2 },
    { x: sR.x - 12, y: sR.y + 12 },
    { x: sR.x - 2, y: sR.y + 26 },
    { x: nb.x + 18, y: rig.bustR.y + 22 },
    { x: nb.x + 5, y: wR.y - 2 },
  ];
  const furL = buildFurTuftBand(collarPointsL, 12, 1);
  const furR = buildFurTuftBand(collarPointsR, 12, 2);
  const cuffL = buildFurTuftBand(
    [
      { x: rig.wristL.x - 7, y: rig.wristL.y - 6 },
      { x: rig.wristL.x + 5, y: rig.wristL.y - 4 },
      { x: rig.wristL.x + 16, y: rig.wristL.y - 2 },
    ],
    6.5,
    3
  );
  const cuffR = buildFurTuftBand(
    [
      { x: rig.wristR.x - 12, y: rig.wristR.y + 2 },
      { x: rig.wristR.x - 2, y: rig.wristR.y },
      { x: rig.wristR.x + 9, y: rig.wristR.y - 2 },
    ],
    6.5,
    4
  );

  // 裙门金绣团花纹样
  const panelEmbroider = Array.from({ length: 5 }, (_, i) => {
    const py = panelTopY + 34 + i * 32;
    const dx = i % 2 === 0 ? -5 : 5;
    return `
      <circle cx="${(midX + dx).toFixed(1)}" cy="${py.toFixed(1)}" r="4.2" fill="${gold}" fill-opacity="0.72"/>
      <circle cx="${(midX + dx).toFixed(1)}" cy="${py.toFixed(1)}" r="1.5" fill="#fef9c3" fill-opacity="0.9"/>
      <path d="M${(midX + dx - 8).toFixed(1)} ${(py + 6).toFixed(1)} Q${(midX + dx).toFixed(1)} ${(py - 6).toFixed(1)} ${(midX + dx + 8).toFixed(1)} ${(py + 6).toFixed(1)}" fill="none" stroke="${gold}" stroke-opacity="0.45" stroke-width="0.9"/>
    `;
  }).join('');

  return {
    back: '',
    front: `
      <g id="outfit-azure-fur-pleat">
        <!-- 1. 象牙放射百褶下裙 -->
        <path d="${skirtPath}" fill="url(#${escapeXml(ids.accentGrad)})" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <g clip-path="url(#${escapeXml(skirtClip)})">
          ${pleats}
          <!-- 2. 宝蓝织金马面裙门 -->
          <path d="${panelPath}" fill="url(#${escapeXml(ids.secondaryGrad)})" stroke="${ink}" stroke-width="${fine}" stroke-linejoin="round"/>
          <path d="${panelPath}" fill="none" stroke="${gold}" stroke-opacity="0.65" stroke-width="1.2" transform="scale(0.88) translate(${(midX * 0.136).toFixed(1)} ${((panelTopY + 95) * 0.136).toFixed(1)})"/>
          ${panelEmbroider}
          <path d="${skirtPath}" fill="url(#${escapeXml(ids.sideShadowGrad)})"/>
        </g>

        <!-- 3. 内搭金丝颈圈与微露领口 -->
        <path d="M${(nb.x - 8.2).toFixed(1)} ${(nb.y - 11).toFixed(1)} Q${nb.x.toFixed(1)} ${(nb.y - 7).toFixed(1)} ${(nb.x + 8.2).toFixed(1)} ${(nb.y - 11).toFixed(1)} L${(nb.x + 9.2).toFixed(1)} ${(nb.y - 2).toFixed(1)} Q${nb.x.toFixed(1)} ${(nb.y + 3).toFixed(1)} ${(nb.x - 9.2).toFixed(1)} ${(nb.y - 2).toFixed(1)} Z" fill="url(#${escapeXml(ids.bodiceGrad)})" stroke="${ink}" stroke-width="${fine}"/>
        <line x1="${(nb.x - 8).toFixed(1)}" y1="${(nb.y - 7).toFixed(1)}" x2="${(nb.x + 8).toFixed(1)}" y2="${(nb.y - 7).toFixed(1)}" stroke="${gold}" stroke-width="1"/>

        <!-- 4. 霁蓝碎花织锦茧型大衣 -->
        <path d="${leftCoat}" fill="url(#${escapeXml(ids.primaryGrad)})" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="${rightCoat}" fill="url(#${escapeXml(ids.primaryGrad)})" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <g clip-path="url(#${escapeXml(coatClip)})">
          <rect x="115" y="135" width="190" height="230" fill="url(#${escapeXml(ids.floralBrocade)})" fill-opacity="0.95"/>
          <path d="M${(sL.x + 2).toFixed(1)} ${(sL.y + 50).toFixed(1)} Q${(hL.x - 10).toFixed(1)} ${(hL.y - 12).toFixed(1)} ${(midX - 24).toFixed(1)} ${(coatHemY - 12).toFixed(1)}" fill="none" stroke="${ink}" stroke-opacity="0.18" stroke-width="1.2"/>
          <path d="M${(sR.x - 2).toFixed(1)} ${(sR.y + 50).toFixed(1)} Q${(hR.x + 10).toFixed(1)} ${(hR.y - 12).toFixed(1)} ${(midX + 24).toFixed(1)} ${(coatHemY - 12).toFixed(1)}" fill="none" stroke="${ink}" stroke-opacity="0.22" stroke-width="1.2"/>
          <path d="${coatCombined}" fill="url(#${escapeXml(ids.sideShadowGrad)})"/>
        </g>

        <!-- 5. 蓬松白狐毛大翻领与袖口（冷灰投影层 + 象牙绒毛层） -->
        <path d="${furL}" fill="${furShadow}" stroke="none" transform="translate(1.5 2.5)"/>
        <path d="${furR}" fill="${furShadow}" stroke="none" transform="translate(1.5 2.5)"/>
        <path d="${furL}" fill="${furBase}" stroke="${ink}" stroke-width="${(inkWidth * 0.45).toFixed(2)}" stroke-linejoin="round"/>
        <path d="${furR}" fill="${furBase}" stroke="${ink}" stroke-width="${(inkWidth * 0.45).toFixed(2)}" stroke-linejoin="round"/>
        <path d="${cuffL}" fill="${furBase}" stroke="${ink}" stroke-width="${(inkWidth * 0.42).toFixed(2)}" stroke-linejoin="round"/>
        <path d="${cuffR}" fill="${furBase}" stroke="${ink}" stroke-width="${(inkWidth * 0.42).toFixed(2)}" stroke-linejoin="round"/>
      </g>
    `,
  };
};
