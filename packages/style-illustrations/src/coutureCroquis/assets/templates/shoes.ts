import { escapeXml } from '@vectorkit/vector-core';
import type { CouturePoint, CoutureShoeId, OutfitRenderContext } from '../../types';

/**
 * 5 套高定鞋履挂件模板（stilettoPump / maryJaneBlock / silkEmbroideredFlat / ankleBoot / strappySandal）
 * 严格绑定至 rigs/croquis-10h.json 的 ankleL/footL 与 ankleR/footR，
 * 分前后层绘制后跟与前鞋面，低鞋口自然透出素白脚背，高筒短靴与绣履完整包覆足踝。
 */

function renderSingleShoe(
  shoeId: CoutureShoeId,
  ankle: CouturePoint,
  foot: CouturePoint,
  side: -1 | 1,
  ctx: OutfitRenderContext
): string {
  const ink = escapeXml(ctx.palette.ink);
  const shoe = escapeXml(ctx.palette.shoe);
  const gold = escapeXml(ctx.palette.gold);
  const accent = escapeXml(ctx.palette.accent);
  const fine = (ctx.inkWidth * 0.52).toFixed(2);
  const hairline = (ctx.inkWidth * 0.36).toFixed(2);

  // 与 buildLegAndFootPath 完全咬合的足部关键坐标
  const ankleOutX = ankle.x + side * 3.0;
  const ankleInX = ankle.x - side * 2.9;
  const midOutX = ankle.x * 0.35 + foot.x * 0.65 + side * 3.9;
  const midOutY = ankle.y + (foot.y - ankle.y) * 0.62;
  const midInX = ankle.x * 0.4 + foot.x * 0.6 - side * 3.1;
  const midInY = ankle.y + (foot.y - ankle.y) * 0.65;
  const toeX = foot.x - side * 0.5;
  const groundY = Math.min(526, foot.y + 1.8);

  // 细跟 / 粗跟位置（藏于足弓正后方并略向内侧偏移，自然支撑重心）
  const heelTopX = ankle.x - side * 0.4;
  const heelTopY = ankle.y + 4;
  const heelBotX = ankle.x - side * 0.6;
  const heelBotY = groundY - 0.5;

  if (shoeId === 'silkEmbroideredFlat') {
    const vampY = ankle.y + 11;
    const bodyPath = [
      `M${(ankleOutX + side * 0.3).toFixed(1)} ${(ankle.y + 4).toFixed(1)}`,
      `C${(ankleOutX + side * 0.8).toFixed(1)} ${(ankle.y + 11).toFixed(1)}, ${(midOutX + side * 0.8).toFixed(1)} ${(midOutY - 4).toFixed(1)}, ${(midOutX + side * 0.4).toFixed(1)} ${midOutY.toFixed(1)}`,
      `Q${(foot.x + side * 3.0).toFixed(1)} ${(groundY - 2.5).toFixed(1)} ${toeX.toFixed(1)} ${groundY.toFixed(1)}`,
      `Q${(foot.x - side * 2.8).toFixed(1)} ${(groundY - 2).toFixed(1)} ${(midInX - side * 0.4).toFixed(1)} ${midInY.toFixed(1)}`,
      `C${(midInX + side * 0.4).toFixed(1)} ${(midInY - 5).toFixed(1)}, ${(ankleInX - side * 0.4).toFixed(1)} ${(ankle.y + 10).toFixed(1)}, ${(ankleInX - side * 0.2).toFixed(1)} ${(ankle.y + 4).toFixed(1)}`,
      `Q${ankle.x.toFixed(1)} ${vampY.toFixed(1)} ${(ankleOutX + side * 0.3).toFixed(1)} ${(ankle.y + 4).toFixed(1)} Z`,
    ].join(' ');
    const pipY = ankle.y + 12.5;
    return `
      <g>
        <path d="${bodyPath}" fill="${shoe}" stroke="${ink}" stroke-width="${fine}" stroke-linejoin="round"/>
        <path d="M${(ankleOutX - side * 0.4).toFixed(1)} ${(ankle.y + 7).toFixed(1)} Q${ankle.x.toFixed(1)} ${pipY.toFixed(1)} ${(ankleInX + side * 0.4).toFixed(1)} ${(ankle.y + 7).toFixed(1)}" fill="none" stroke="${gold}" stroke-width="0.9" stroke-linecap="round"/>
        <circle cx="${toeX.toFixed(1)}" cy="${(groundY - 5.2).toFixed(1)}" r="1.45" fill="${gold}" stroke="${ink}" stroke-width="0.4"/>
        <path d="M${(toeX - 2.2).toFixed(1)} ${(groundY - 3.6).toFixed(1)} Q${toeX.toFixed(1)} ${(groundY - 2.0).toFixed(1)} ${(toeX + 2.2).toFixed(1)} ${(groundY - 3.6).toFixed(1)}" fill="none" stroke="${gold}" stroke-width="0.7" stroke-linecap="round"/>
      </g>
    `;
  }

  if (shoeId === 'maryJaneBlock') {
    const strapY = ankle.y + 7.5;
    const blockHeel = `M${(heelTopX - 2.2).toFixed(1)} ${(heelTopY + 1).toFixed(1)} L${(heelTopX + 2.2).toFixed(1)} ${(heelTopY + 1).toFixed(1)} L${(heelBotX + 1.9).toFixed(1)} ${heelBotY.toFixed(1)} L${(heelBotX - 1.9).toFixed(1)} ${heelBotY.toFixed(1)} Z`;
    const toeBox = [
      `M${midOutX.toFixed(1)} ${(midOutY - 3).toFixed(1)}`,
      `Q${(foot.x + side * 2.8).toFixed(1)} ${(groundY - 2.5).toFixed(1)} ${(toeX + side * 1.4).toFixed(1)} ${groundY.toFixed(1)}`,
      `L${(toeX - side * 1.8).toFixed(1)} ${groundY.toFixed(1)}`,
      `Q${(foot.x - side * 2.8).toFixed(1)} ${(groundY - 2.2).toFixed(1)} ${midInX.toFixed(1)} ${(midInY - 3).toFixed(1)}`,
      `Q${foot.x.toFixed(1)} ${(midOutY + 2).toFixed(1)} ${midOutX.toFixed(1)} ${(midOutY - 3).toFixed(1)} Z`,
    ].join(' ');
    return `
      <g>
        <path d="${blockHeel}" fill="${shoe}" stroke="${ink}" stroke-width="${fine}" stroke-linejoin="round"/>
        <path d="M${(ankleOutX + side * 0.2).toFixed(1)} ${(strapY - 1.3).toFixed(1)} Q${ankle.x.toFixed(1)} ${(strapY + 2.2).toFixed(1)} ${(ankleInX - side * 0.2).toFixed(1)} ${(strapY - 1.3).toFixed(1)} L${(ankleInX - side * 0.2).toFixed(1)} ${(strapY + 1.2).toFixed(1)} Q${ankle.x.toFixed(1)} ${(strapY + 4.4).toFixed(1)} ${(ankleOutX + side * 0.2).toFixed(1)} ${(strapY + 1.2).toFixed(1)} Z" fill="${shoe}" stroke="${ink}" stroke-width="${hairline}" stroke-linejoin="round"/>
        <circle cx="${(ankleOutX - side * 0.4).toFixed(1)}" cy="${(strapY + 0.2).toFixed(1)}" r="1.15" fill="${gold}" stroke="${ink}" stroke-width="0.4"/>
        <path d="${toeBox}" fill="${shoe}" stroke="${ink}" stroke-width="${fine}" stroke-linejoin="round"/>
      </g>
    `;
  }

  if (shoeId === 'ankleBoot') {
    const cuffY = ankle.y - 16;
    const blockHeel = `M${(heelTopX - 2.0).toFixed(1)} ${(heelTopY + 3).toFixed(1)} L${(heelTopX + 2.0).toFixed(1)} ${(heelTopY + 3).toFixed(1)} L${(heelBotX + 1.7).toFixed(1)} ${heelBotY.toFixed(1)} L${(heelBotX - 1.7).toFixed(1)} ${heelBotY.toFixed(1)} Z`;
    const bootPath = [
      `M${(ankleOutX + side * 0.5).toFixed(1)} ${cuffY.toFixed(1)}`,
      `Q${ankle.x.toFixed(1)} ${(cuffY + 2.2).toFixed(1)} ${(ankleInX - side * 0.5).toFixed(1)} ${cuffY.toFixed(1)}`,
      `L${(ankleInX - side * 0.3).toFixed(1)} ${(ankle.y + 4).toFixed(1)}`,
      `C${(midInX + side * 0.4).toFixed(1)} ${(midInY - 6).toFixed(1)}, ${(midInX - side * 0.3).toFixed(1)} ${(midInY - 1).toFixed(1)}, ${(midInX - side * 0.2).toFixed(1)} ${midInY.toFixed(1)}`,
      `Q${(foot.x - side * 2.4).toFixed(1)} ${(groundY - 1.8).toFixed(1)} ${toeX.toFixed(1)} ${(groundY + 0.4).toFixed(1)}`,
      `Q${(foot.x + side * 2.6).toFixed(1)} ${(groundY - 2).toFixed(1)} ${(midOutX + side * 0.3).toFixed(1)} ${midOutY.toFixed(1)}`,
      `C${(midOutX + side * 0.4).toFixed(1)} ${(midOutY - 5).toFixed(1)}, ${(ankleOutX + side * 0.5).toFixed(1)} ${(ankle.y + 4).toFixed(1)}, ${(ankleOutX + side * 0.5).toFixed(1)} ${cuffY.toFixed(1)} Z`,
    ].join(' ');
    return `
      <g>
        <path d="${blockHeel}" fill="${ink}" stroke="${ink}" stroke-width="${hairline}" stroke-linejoin="round"/>
        <path d="${bootPath}" fill="${shoe}" stroke="${ink}" stroke-width="${fine}" stroke-linejoin="round"/>
        <path d="M${ankle.x.toFixed(1)} ${(cuffY + 3).toFixed(1)} Q${(ankle.x * 0.5 + foot.x * 0.5).toFixed(1)} ${(ankle.y + 9).toFixed(1)} ${toeX.toFixed(1)} ${(groundY - 3).toFixed(1)}" fill="none" stroke="${ink}" stroke-opacity="0.34" stroke-width="${hairline}" stroke-linecap="round"/>
        <line x1="${(ankleOutX - side * 0.3).toFixed(1)}" y1="${(cuffY + 3).toFixed(1)}" x2="${(ankleOutX - side * 0.3).toFixed(1)}" y2="${(cuffY + 8).toFixed(1)}" stroke="${gold}" stroke-width="0.95" stroke-linecap="round"/>
      </g>
    `;
  }

  if (shoeId === 'strappySandal') {
    const stiletto = `M${(heelTopX - 1.4).toFixed(1)} ${(heelTopY + 1).toFixed(1)} L${(heelTopX + 1.4).toFixed(1)} ${(heelTopY + 1).toFixed(1)} L${(heelBotX + 0.7).toFixed(1)} ${heelBotY.toFixed(1)} L${(heelBotX - 0.7).toFixed(1)} ${heelBotY.toFixed(1)} Z`;
    const toeStrapY = midOutY + 2;
    return `
      <g>
        <path d="${stiletto}" fill="${shoe}" stroke="${ink}" stroke-width="${hairline}" stroke-linejoin="round"/>
        <path d="M${(ankleOutX + side * 0.3).toFixed(1)} ${(ankle.y - 3).toFixed(1)} Q${ankle.x.toFixed(1)} ${(ankle.y + 3).toFixed(1)} ${(ankleInX - side * 0.3).toFixed(1)} ${(ankle.y + 1).toFixed(1)}" fill="none" stroke="${shoe}" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M${(ankleOutX + side * 0.3).toFixed(1)} ${(ankle.y - 3).toFixed(1)} Q${ankle.x.toFixed(1)} ${(ankle.y + 3).toFixed(1)} ${(ankleInX - side * 0.3).toFixed(1)} ${(ankle.y + 1).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="0.7" stroke-linecap="round"/>
        <path d="M${(ankleInX - side * 0.3).toFixed(1)} ${(ankle.y - 3).toFixed(1)} Q${ankle.x.toFixed(1)} ${(ankle.y + 3).toFixed(1)} ${(ankleOutX + side * 0.3).toFixed(1)} ${(ankle.y + 1).toFixed(1)}" fill="none" stroke="${shoe}" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M${(ankleInX - side * 0.3).toFixed(1)} ${(ankle.y - 3).toFixed(1)} Q${ankle.x.toFixed(1)} ${(ankle.y + 3).toFixed(1)} ${(ankleOutX + side * 0.3).toFixed(1)} ${(ankle.y + 1).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="0.7" stroke-linecap="round"/>
        <path d="M${midOutX.toFixed(1)} ${toeStrapY.toFixed(1)} Q${foot.x.toFixed(1)} ${(toeStrapY + 3).toFixed(1)} ${midInX.toFixed(1)} ${(toeStrapY + 0.5).toFixed(1)} L${(midInX + side * 0.2).toFixed(1)} ${(toeStrapY + 3.2).toFixed(1)} Q${foot.x.toFixed(1)} ${(toeStrapY + 5.6).toFixed(1)} ${(midOutX - side * 0.2).toFixed(1)} ${(toeStrapY + 2.8).toFixed(1)} Z" fill="${shoe}" stroke="${ink}" stroke-width="${hairline}" stroke-linejoin="round"/>
        <path d="M${(foot.x - side * 2.4).toFixed(1)} ${(groundY - 1.5).toFixed(1)} Q${toeX.toFixed(1)} ${(groundY + 1.4).toFixed(1)} ${(foot.x + side * 2.4).toFixed(1)} ${(groundY - 1.5).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.2" stroke-linecap="round"/>
        <circle cx="${(ankleOutX - side * 0.2).toFixed(1)}" cy="${(ankle.y + 0.5).toFixed(1)}" r="1.05" fill="${gold}" stroke="${ink}" stroke-width="0.35"/>
      </g>
    `;
  }

  // 默认：stilettoPump（高定细跟尖头高跟鞋）
  const stiletto = `M${(heelTopX - 1.5).toFixed(1)} ${(heelTopY + 1).toFixed(1)} L${(heelTopX + 1.5).toFixed(1)} ${(heelTopY + 1).toFixed(1)} L${(heelBotX + 0.7).toFixed(1)} ${heelBotY.toFixed(1)} L${(heelBotX - 0.7).toFixed(1)} ${heelBotY.toFixed(1)} Z`;
  const pumpPath = [
    `M${(midOutX + side * 0.3).toFixed(1)} ${(midOutY - 4).toFixed(1)}`,
    `Q${(foot.x + side * 2.6).toFixed(1)} ${(groundY - 2.2).toFixed(1)} ${toeX.toFixed(1)} ${(groundY + 0.4).toFixed(1)}`,
    `Q${(foot.x - side * 2.5).toFixed(1)} ${(groundY - 2.2).toFixed(1)} ${(midInX - side * 0.3).toFixed(1)} ${(midInY - 4).toFixed(1)}`,
    `Q${foot.x.toFixed(1)} ${(midOutY + 2.5).toFixed(1)} ${(midOutX + side * 0.3).toFixed(1)} ${(midOutY - 4).toFixed(1)} Z`,
  ].join(' ');
  const sideCounter = `M${(ankleOutX + side * 0.2).toFixed(1)} ${(ankle.y + 6).toFixed(1)} Q${(midOutX + side * 0.5).toFixed(1)} ${(midOutY - 8).toFixed(1)} ${(midOutX + side * 0.2).toFixed(1)} ${(midOutY - 2).toFixed(1)} L${(midOutX - side * 0.7).toFixed(1)} ${(midOutY - 3).toFixed(1)} Q${(ankle.x + side * 1.4).toFixed(1)} ${(ankle.y + 11).toFixed(1)} ${(ankleOutX + side * 0.2).toFixed(1)} ${(ankle.y + 6).toFixed(1)} Z`;
  return `
    <g>
      <path d="${stiletto}" fill="${shoe}" stroke="${ink}" stroke-width="${hairline}" stroke-linejoin="round"/>
      <line x1="${(heelBotX - 0.7).toFixed(1)}" y1="${(heelBotY - 0.4).toFixed(1)}" x2="${(heelBotX + 0.7).toFixed(1)}" y2="${(heelBotY - 0.4).toFixed(1)}" stroke="${gold}" stroke-width="1.1"/>
      <path d="${sideCounter}" fill="${shoe}" stroke="${ink}" stroke-width="${hairline}" stroke-linejoin="round"/>
      <path d="${pumpPath}" fill="${shoe}" stroke="${ink}" stroke-width="${fine}" stroke-linejoin="round"/>
      <path d="M${(toeX - side * 0.8).toFixed(1)} ${(groundY - 4.5).toFixed(1)} Q${foot.x.toFixed(1)} ${(groundY - 2.6).toFixed(1)} ${(toeX + side * 0.9).toFixed(1)} ${(groundY - 4.5).toFixed(1)}" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="0.7" stroke-linecap="round"/>
    </g>
  `;
}

export function renderShoeTemplate(
  shoeId: CoutureShoeId,
  ctx: OutfitRenderContext
): string {
  const { rig } = ctx;
  return `
    <g id="couture-shoes-${escapeXml(shoeId)}">
      ${renderSingleShoe(shoeId, rig.ankleL, rig.footL, -1, ctx)}
      ${renderSingleShoe(shoeId, rig.ankleR, rig.footR, 1, ctx)}
    </g>
  `;
}
