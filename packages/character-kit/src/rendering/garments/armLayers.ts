import { escapeXml, type SvgDefsRegistry } from '@vectorkit/vector-core';
import { fmt, hashPathId, lerpPoint } from '../../geometry/math';
import {
  buildForearmStrokePath,
  buildSmoothLimbPath,
  renderExposedWristAndHand,
} from '../../pose/limbPaths';
import { renderSingleArmSkin } from '../../pose/rigSkinning';
import type { CharacterPalette, PoseRig } from '../../types';

interface ArmRenderLayers {
  sleevePath: string;
  forearmStrokePath: string;
  creaseSvg: string;
  armpitSeamSvg: string;
  underSkinAndHand: string;
}

function buildArmLayers(params: {
  side: 'left' | 'right';
  rig: PoseRig;
  palette: CharacterPalette;
  shortSleeve: boolean;
}): ArmRenderLayers {
  const { side, rig, palette, shortSleeve } = params;
  const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
  const shoulder = side === 'left' ? rig.shoulderL : rig.shoulderR;
  const elbow = side === 'left' ? rig.elbowL : rig.elbowR;
  const wrist = side === 'left' ? rig.wristL : rig.wristR;
  const gesture = side === 'left' ? rig.handGestureL : rig.handGestureR;
  const handAngle = side === 'left' ? rig.handAngleL : rig.handAngleR;
  const ls = rig.metrics.limbScale;

  const isHanging = elbow.y > shoulder.y + 18 && Math.abs(elbow.x - shoulder.x) < 28;
  const seamStartX = shoulder.x + (side === 'left' ? 6.0 * ls : -6.0 * ls);
  const seamEndX = shoulder.x + (side === 'left' ? 7.5 * ls : -7.5 * ls);
  const armpitSeamSvg =
    !isFlat && isHanging
      ? `<path d="M${fmt(seamStartX)} ${fmt(shoulder.y + 9.5)} Q${fmt(seamEndX)} ${fmt(shoulder.y + 13.0)} ${fmt(seamEndX)} ${fmt(shoulder.y + 16.5)}" fill="none" stroke="${palette.ink}" stroke-opacity="0.34" stroke-width="${(palette.detailStrokeWidth * 0.78).toFixed(2)}" stroke-linecap="round"/>`
      : '';

  if (shortSleeve) {
    const mid = lerpPoint(shoulder, elbow, 0.4);
    const pMid = lerpPoint(shoulder, mid, 0.5);
    const r0 = 8.4 * ls;
    const r1 = 8.0 * ls;
    const r2 = 7.4 * ls;
    const sleevePath = buildSmoothLimbPath({
      p0: shoulder,
      p1: pMid,
      p2: mid,
      r0,
      r1,
      r2,
      startCap: 'round',
      endCap: 'cuff',
    });
    const forearmStrokePath = buildForearmStrokePath({
      p0: shoulder,
      p1: pMid,
      p2: mid,
      r0,
      r1,
      r2,
    });
    const skinAndHand = renderSingleArmSkin(side, rig, palette, true);
    return {
      sleevePath,
      forearmStrokePath,
      creaseSvg: '',
      armpitSeamSvg,
      underSkinAndHand: skinAndHand,
    };
  }

  const isPocketed = gesture === 'pocketTucked';
  const cuffPoint = isPocketed ? wrist : lerpPoint(elbow, wrist, 0.85);

  const r0 = 8.4 * ls;
  const r1 = 7.7 * ls;
  const r2 = Math.max(5.6, Math.min(8.0, 6.6 * ls));

  const sleevePath = buildSmoothLimbPath({
    p0: shoulder,
    p1: elbow,
    p2: cuffPoint,
    r0,
    r1,
    r2,
    startCap: 'round',
    endCap: 'cuff',
  });

  const forearmStrokePath = buildForearmStrokePath({
    p0: shoulder,
    p1: elbow,
    p2: cuffPoint,
    r0,
    r1,
    r2,
  });

  let creaseSvg = '';
  if (!isFlat) {
    const v1x = shoulder.x - elbow.x;
    const v1y = shoulder.y - elbow.y;
    const v2x = cuffPoint.x - elbow.x;
    const v2y = cuffPoint.y - elbow.y;
    const l1 = Math.hypot(v1x, v1y) || 1;
    const l2 = Math.hypot(v2x, v2y) || 1;
    const dot = (v1x * v2x + v1y * v2y) / (l1 * l2);
    if (dot > -0.55) {
      const bx = v1x / l1 + v2x / l2;
      const by = v1y / l1 + v2y / l2;
      const bLen = Math.hypot(bx, by) || 1;
      const ux = bx / bLen;
      const uy = by / bLen;
      creaseSvg = `<line x1="${fmt(elbow.x + ux * r1)}" y1="${fmt(elbow.y + uy * r1)}" x2="${fmt(elbow.x + ux * (r1 * 0.46))}" y2="${fmt(elbow.y + uy * (r1 * 0.46))}" stroke="${palette.ink}" stroke-opacity="0.34" stroke-width="${(palette.strokeWidth * 0.68).toFixed(2)}" stroke-linecap="round"/>`;
    }
  }

  const exposedWristAndHand = isPocketed
    ? ''
    : renderExposedWristAndHand({
        side,
        elbow,
        wrist,
        gesture,
        handAngle,
        palette,
        limbScale: ls,
      });

  return {
    sleevePath,
    forearmStrokePath,
    creaseSvg,
    armpitSeamSvg,
    underSkinAndHand: exposedWristAndHand,
  };
}

/**
 * 合成上衣躯干、双袖及衣面裁切细节
 * 规范化改进：不再在 body 中内联 <defs><clipPath>，而是统一注册到顶层 SvgDefsRegistry，
 * 确保同一页面渲染多个角色时 clipPath ID 确定性隔离、无碰撞。
 */
export function renderUnifiedTopWithArms(params: {
  rig: PoseRig;
  torsoPath: string;
  torsoFill: string;
  sleeveFill: string;
  palette: CharacterPalette;
  shortSleeve?: boolean;
  collarOverlay?: string;
  interiorDetails: string;
  defs?: SvgDefsRegistry;
}): string {
  const {
    rig,
    torsoPath,
    torsoFill,
    sleeveFill,
    palette,
    shortSleeve = false,
    collarOverlay = '',
    interiorDetails,
    defs,
  } = params;
  const isFlat = palette.outlineMode === 'none' || palette.strokeWidth <= 0;
  const sw = palette.strokeWidth;
  const outerW = (sw * 2).toFixed(2);
  const dx = fmt(rig.neckBase.x - 100);
  const dy = fmt(rig.neckBase.y - 140);
  const lean = fmt(rig.spineLean);

  const rawClipKey = hashPathId(torsoPath);
  const clipId = defs
    ? defs.register(rawClipKey, (id) => `<clipPath id="${escapeXml(id)}"><path d="${torsoPath}"/></clipPath>`)
    : rawClipKey;

  const leftBehind = rig.armsOrder.left === 'behind';
  const rightBehind = rig.armsOrder.right === 'behind';

  const leftArm = buildArmLayers({ side: 'left', rig, palette, shortSleeve });
  const rightArm = buildArmLayers({ side: 'right', rig, palette, shortSleeve });

  // 若调用方未提供顶层 defs 注册表（兼容孤立单测），才退回局部内联 <defs>
  const inlineClipDef = defs
    ? ''
    : `<defs><clipPath id="${escapeXml(clipId)}"><path d="${torsoPath}"/></clipPath></defs>`;

  return `
    ${rightBehind ? rightArm.underSkinAndHand : ''}
    ${leftBehind ? leftArm.underSkinAndHand : ''}

    ${
      isFlat
        ? ''
        : `<path d="${rightArm.sleevePath}" fill="none" stroke="${palette.ink}" stroke-width="${outerW}" stroke-linejoin="round"/>
           <path d="${leftArm.sleevePath}" fill="none" stroke="${palette.ink}" stroke-width="${outerW}" stroke-linejoin="round"/>
           <path d="${torsoPath}" fill="none" stroke="${palette.ink}" stroke-width="${outerW}" stroke-linejoin="round"/>`
    }

    ${rightBehind ? `<path d="${rightArm.sleevePath}" fill="${sleeveFill}"/>${rightArm.creaseSvg}` : ''}
    ${leftBehind ? `<path d="${leftArm.sleevePath}" fill="${sleeveFill}"/>${leftArm.creaseSvg}` : ''}
    <path d="${torsoPath}" fill="${torsoFill}"/>

    ${rightBehind ? rightArm.armpitSeamSvg : ''}
    ${leftBehind ? leftArm.armpitSeamSvg : ''}

    ${inlineClipDef}
    <g clip-path="url(#${escapeXml(clipId)})">
      <g transform="translate(${dx}, ${dy}) rotate(${lean}, 100, 140)">
        ${interiorDetails}
      </g>
    </g>
    ${
      collarOverlay
        ? `<g transform="translate(${dx}, ${dy}) rotate(${lean}, 100, 140)">${collarOverlay}</g>`
        : ''
    }

    ${!rightBehind ? `${rightArm.underSkinAndHand}<path d="${rightArm.sleevePath}" fill="${sleeveFill}"/>${isFlat ? '' : `<path d="${rightArm.forearmStrokePath}" fill="none" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`}${rightArm.creaseSvg}` : ''}
    ${!leftBehind ? `${leftArm.underSkinAndHand}<path d="${leftArm.sleevePath}" fill="${sleeveFill}"/>${isFlat ? '' : `<path d="${leftArm.forearmStrokePath}" fill="none" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`}${leftArm.creaseSvg}` : ''}
  `;
}
