import { escapeXml } from '@vectorkit/vector-core';
import type { CoutureColorway, CouturePoseRig } from './types';

/**
 * 一体化无接缝皮肤底模渲染器（Outline-Under-Fill）
 * 严格读取 rigs/croquis-10h.json 的黄金素体坐标，双遍绘制彻底消除肩峰/腋窝/髋腿拼接黑线。
 */

export interface CoutureMannequinOcclusion {
  shoulders?: boolean;
  upperArms?: boolean;
  upperThighs?: boolean;
}

function buildArmPath(
  sh: { x: number; y: number },
  el: { x: number; y: number },
  wr: { x: number; y: number },
  side: -1 | 1,
  handMode: 'relaxed' | 'hold' = 'relaxed',
  hideUpperArm = false
): string {
  // 若外套/云肩/长袖覆盖上臂，将手臂皮肤起点收缩至肘上袖腔内（约肩-肘 56% 处），彻底杜绝肩峰与大臂皮肤穿模
  const effectiveSh = hideUpperArm
    ? {
        x: sh.x * 0.42 + el.x * 0.58 - side * 1.5,
        y: sh.y * 0.42 + el.y * 0.58,
      }
    : sh;

  // 肩头外沿与胸廓内嵌根部（配合 Outline-Under-Fill 消除肩缝）
  const shOuterX = hideUpperArm ? effectiveSh.x + side * 3.0 : effectiveSh.x + side * 3.8;
  const shOuterY = hideUpperArm ? effectiveSh.y + 1.5 : effectiveSh.y + 4.5;
  const shRootTopX = hideUpperArm ? effectiveSh.x - side * 3.2 : effectiveSh.x - side * 12;
  const shRootTopY = hideUpperArm ? effectiveSh.y + 2.0 : effectiveSh.y - 1;
  const shRootBotX = hideUpperArm ? effectiveSh.x - side * 3.0 : effectiveSh.x - side * 11;
  const shRootBotY = hideUpperArm ? effectiveSh.y + 9.0 : effectiveSh.y + 22;

  const dx1 = el.x - shOuterX;
  const dy1 = el.y - shOuterY;
  const d1 = Math.hypot(dx1, dy1) || 1;
  const u1x = dx1 / d1;
  const u1y = dy1 / d1;
  // 与肢体方向保持严格同侧（绝不对符号做翻转，避免前臂上抬时左右边交叉拧麻花）
  const n1x = u1y * side;
  const n1y = -u1x * side;

  const dx2 = wr.x - el.x;
  const dy2 = wr.y - el.y;
  const d2 = Math.hypot(dx2, dy2) || 1;
  const u2x = dx2 / d2;
  const u2y = dy2 / d2;
  const n2x = u2y * side;
  const n2y = -u2x * side;

  const dot = Math.max(-0.92, Math.min(1, u1x * u2x + u1y * u2y));
  const signedTurn = (u1x * u2y - u1y * u2x) * side;
  const bx = n1x + n2x;
  const by = n1y + n2y;
  const bLen = Math.hypot(bx, by);
  const bisX = bLen > 0.05 ? bx / bLen : n1x;
  const bisY = bLen > 0.05 ? by / bLen : n1y;

  const rEl = 3.4;
  const bendAngle = Math.acos(dot);
  const innerMiter = Math.min(1.18, 1 / Math.max(0.48, Math.cos(bendAngle * 0.5)));
  const fillet = Math.min(d1 * 0.3, d2 * 0.32, 9.5);
  const outerCtrlScale = 1.08 + (1 - dot) * 0.16;

  // +n 侧线段：从 shOuter 走到 wrPlus
  const wrHalfW = 2.35;
  const wrPlusX = wr.x + n2x * wrHalfW;
  const wrPlusY = wr.y + n2y * wrHalfW;
  const wrMinusX = wr.x - n2x * wrHalfW;
  const wrMinusY = wr.y - n2y * wrHalfW;

  let armPlusSide: string;
  let armMinusSide: string;

  if (Math.abs(signedTurn) < 0.06 && dot > 0.96) {
    const midPx = el.x + bisX * rEl;
    const midPy = el.y + bisY * rEl;
    const midMx = el.x - bisX * rEl;
    const midMy = el.y - bisY * rEl;
    armPlusSide = `C${((shOuterX + midPx) * 0.5 + n1x * 1.4).toFixed(1)} ${((shOuterY + midPy) * 0.5 + n1y * 1.4).toFixed(1)}, ${(midPx - u1x * 8).toFixed(1)} ${(midPy - u1y * 8).toFixed(1)}, ${midPx.toFixed(1)} ${midPy.toFixed(1)} L${wrPlusX.toFixed(1)} ${wrPlusY.toFixed(1)}`;
    armMinusSide = `L${midMx.toFixed(1)} ${midMy.toFixed(1)} C${(midMx - u1x * 10).toFixed(1)} ${(midMy - u1y * 10).toFixed(1)}, ${(shRootBotX + side * 1.8).toFixed(1)} ${(shRootBotY + 10).toFixed(1)}, ${shRootBotX.toFixed(1)} ${shRootBotY.toFixed(1)}`;
  } else if (signedTurn > 0) {
    // +n 为外凸肘骨（平滑圆角过渡），-n 为内凹肘窝
    const outInX = el.x - u1x * fillet + n1x * rEl;
    const outInY = el.y - u1y * fillet + n1y * rEl;
    const outOutX = el.x + u2x * fillet + n2x * rEl;
    const outOutY = el.y + u2y * fillet + n2y * rEl;
    const outCtrlX = el.x + bisX * (rEl * outerCtrlScale);
    const outCtrlY = el.y + bisY * (rEl * outerCtrlScale);
    const inMiterX = el.x - bisX * (rEl * innerMiter);
    const inMiterY = el.y - bisY * (rEl * innerMiter);

    armPlusSide =
      `C${((shOuterX + outInX) * 0.5 + n1x * 1.2).toFixed(1)} ${((shOuterY + outInY) * 0.5 + n1y * 1.2).toFixed(1)}, ${(outInX - u1x * 6).toFixed(1)} ${(outInY - u1y * 6).toFixed(1)}, ${outInX.toFixed(1)} ${outInY.toFixed(1)} ` +
      `Q${outCtrlX.toFixed(1)} ${outCtrlY.toFixed(1)} ${outOutX.toFixed(1)} ${outOutY.toFixed(1)} ` +
      `L${wrPlusX.toFixed(1)} ${wrPlusY.toFixed(1)}`;
    armMinusSide =
      `L${inMiterX.toFixed(1)} ${inMiterY.toFixed(1)} ` +
      `C${(inMiterX - u1x * 12).toFixed(1)} ${(inMiterY - u1y * 12).toFixed(1)}, ${(shRootBotX + side * 1.8).toFixed(1)} ${(shRootBotY + 10).toFixed(1)}, ${shRootBotX.toFixed(1)} ${shRootBotY.toFixed(1)}`;
  } else {
    // 外展上抬曲肘：+n 为内凹肘窝（平滑斜接），-n 为外凸肘尖（圆弧倒角）
    const inMiterX = el.x + bisX * (rEl * innerMiter);
    const inMiterY = el.y + bisY * (rEl * innerMiter);
    const outOutX = el.x + u2x * fillet - n2x * rEl;
    const outOutY = el.y + u2y * fillet - n2y * rEl;
    const outInX = el.x - u1x * fillet - n1x * rEl;
    const outInY = el.y - u1y * fillet - n1y * rEl;
    const outCtrlX = el.x - bisX * (rEl * outerCtrlScale);
    const outCtrlY = el.y - bisY * (rEl * outerCtrlScale);

    armPlusSide =
      `C${((shOuterX + inMiterX) * 0.5 + n1x * 1.0).toFixed(1)} ${((shOuterY + inMiterY) * 0.5 + n1y * 1.0).toFixed(1)}, ${(inMiterX - u1x * 8).toFixed(1)} ${(inMiterY - u1y * 8).toFixed(1)}, ${inMiterX.toFixed(1)} ${inMiterY.toFixed(1)} ` +
      `L${wrPlusX.toFixed(1)} ${wrPlusY.toFixed(1)}`;
    armMinusSide =
      `L${outOutX.toFixed(1)} ${outOutY.toFixed(1)} ` +
      `Q${outCtrlX.toFixed(1)} ${outCtrlY.toFixed(1)} ${outInX.toFixed(1)} ${outInY.toFixed(1)} ` +
      `C${(outInX - u1x * 12).toFixed(1)} ${(outInY - u1y * 12).toFixed(1)}, ${(shRootBotX + side * 1.8).toFixed(1)} ${(shRootBotY + 10).toFixed(1)}, ${shRootBotX.toFixed(1)} ${shRootBotY.toFixed(1)}`;
  }

  // 优雅纤长时尚手型：根据前臂仰角自动对齐大拇指（靠上/内侧）与小指侧（靠下/外侧），消除手腕折角
  const isHold = handMode === 'hold';
  const isThumbOnPlus = isHold && u2y < 0;
  const thumbSideSign = isThumbOnPlus ? 1 : -1;
  const pinkyNx = -thumbSideSign * n2x;
  const pinkyNy = -thumbSideSign * n2y;
  const thumbNx = thumbSideSign * n2x;
  const thumbNy = thumbSideSign * n2y;

  const handDirX = u2x * 0.96 + (isHold ? thumbNx * 0.14 : -side * 0.14);
  const handDirY = u2y * 0.96 + (isHold ? thumbNy * 0.14 : 0.12);

  const wrPinkyX = wr.x + pinkyNx * wrHalfW;
  const wrPinkyY = wr.y + pinkyNy * wrHalfW;
  const wrThumbX = wr.x + thumbNx * wrHalfW;
  const wrThumbY = wr.y + thumbNy * wrHalfW;

  const knuckleOutX = wrPinkyX + handDirX * (isHold ? 5.0 : 7.4) + pinkyNx * (isHold ? 0.9 : 1.3);
  const knuckleOutY = wrPinkyY + handDirY * (isHold ? 5.0 : 7.4) + pinkyNy * (isHold ? 0.9 : 1.3);
  const pinkyTipX = wrPinkyX + handDirX * (isHold ? 9.8 : 15.2) + pinkyNx * (isHold ? -0.4 : 0.4);
  const pinkyTipY = wrPinkyY + handDirY * (isHold ? 9.8 : 15.2) + pinkyNy * (isHold ? -0.4 : 0.4);
  const middleTipX = wr.x + handDirX * (isHold ? 12.6 : 20.2) + thumbNx * (isHold ? 0.8 : 0.6);
  const middleTipY = wr.y + handDirY * (isHold ? 12.6 : 20.2) + thumbNy * (isHold ? 0.8 : 0.6);
  const indexBaseX = wrThumbX + handDirX * (isHold ? 6.8 : 9.6) + thumbNx * 1.2;
  const indexBaseY = wrThumbY + handDirY * (isHold ? 6.8 : 9.6) + thumbNy * 1.2;
  const thumbTipX = wrThumbX + handDirX * (isHold ? 7.6 : 10.4) + thumbNx * (isHold ? 2.6 : 3.4);
  const thumbTipY = wrThumbY + handDirY * (isHold ? 7.6 : 10.4) + thumbNy * (isHold ? 2.6 : 3.4);
  const thumbWebX = wrThumbX + handDirX * (isHold ? 4.2 : 5.6) + thumbNx * (isHold ? 1.4 : 1.8);
  const thumbWebY = wrThumbY + handDirY * (isHold ? 4.2 : 5.6) + thumbNy * (isHold ? 1.4 : 1.8);

  const handSegments = isThumbOnPlus
    ? [
        `Q${(wrThumbX + thumbNx * 0.5).toFixed(1)} ${(wrThumbY + thumbNy * 0.5).toFixed(1)} ${thumbWebX.toFixed(1)} ${thumbWebY.toFixed(1)}`,
        `Q${(thumbTipX + thumbNx * 0.7).toFixed(1)} ${(thumbTipY + thumbNy * 0.7).toFixed(1)} ${thumbTipX.toFixed(1)} ${thumbTipY.toFixed(1)}`,
        `L${indexBaseX.toFixed(1)} ${indexBaseY.toFixed(1)}`,
        `Q${middleTipX.toFixed(1)} ${(middleTipY - 0.6).toFixed(1)} ${pinkyTipX.toFixed(1)} ${pinkyTipY.toFixed(1)}`,
        `Q${((knuckleOutX + pinkyTipX) * 0.5 + pinkyNx * 0.4).toFixed(1)} ${((knuckleOutY + pinkyTipY) * 0.5 + pinkyNy * 0.4).toFixed(1)} ${knuckleOutX.toFixed(1)} ${knuckleOutY.toFixed(1)}`,
        `Q${(wrPinkyX + pinkyNx * 0.4).toFixed(1)} ${(wrPinkyY + pinkyNy * 0.4).toFixed(1)} ${wrPinkyX.toFixed(1)} ${wrPinkyY.toFixed(1)}`,
      ]
    : [
        `Q${(knuckleOutX + pinkyNx * 0.4).toFixed(1)} ${(knuckleOutY + pinkyNy * 0.4).toFixed(1)} ${knuckleOutX.toFixed(1)} ${knuckleOutY.toFixed(1)}`,
        `Q${((knuckleOutX + pinkyTipX) * 0.5 + pinkyNx * 0.4).toFixed(1)} ${((knuckleOutY + pinkyTipY) * 0.5 + pinkyNy * 0.4).toFixed(1)} ${pinkyTipX.toFixed(1)} ${pinkyTipY.toFixed(1)}`,
        `Q${middleTipX.toFixed(1)} ${(middleTipY + (isHold ? -0.4 : 1.6)).toFixed(1)} ${indexBaseX.toFixed(1)} ${indexBaseY.toFixed(1)}`,
        `L${(thumbTipX - thumbNx * 0.4).toFixed(1)} ${(thumbTipY + 0.6).toFixed(1)}`,
        `Q${(thumbTipX + thumbNx * 0.6).toFixed(1)} ${(thumbTipY + 0.3).toFixed(1)} ${thumbWebX.toFixed(1)} ${thumbWebY.toFixed(1)}`,
        `Q${(wrThumbX + thumbNx * 0.6).toFixed(1)} ${(wrThumbY + thumbNy * 0.6).toFixed(1)} ${wrThumbX.toFixed(1)} ${wrThumbY.toFixed(1)}`,
      ];

  return [
    `M${shRootTopX.toFixed(1)} ${shRootTopY.toFixed(1)}`,
    hideUpperArm
      ? `L${shOuterX.toFixed(1)} ${shOuterY.toFixed(1)}`
      : `Q${(effectiveSh.x + side * 1.8).toFixed(1)} ${(effectiveSh.y - 3.2).toFixed(1)} ${shOuterX.toFixed(1)} ${shOuterY.toFixed(1)}`,
    armPlusSide,
    ...handSegments,
    armMinusSide,
    'Z',
  ].join(' ');
}

function buildTorsoPath(
  rig: CouturePoseRig,
  hideShoulders = false,
  hideUpperThighs = false
): string {
  const crotchX = (rig.hipL.x + rig.hipR.x) * 0.5 + rig.sway * 0.14;
  const crotchY = (rig.hipL.y + rig.hipR.y) * 0.5 + 17;

  if (hideShoulders) {
    // 闭肩服饰遮罩模式：保留修长颈部至锁骨内缘，两侧轮廓内收至衣身安全区，彻底消除斜方肌/肩头穿模
    const lowerInner = hideUpperThighs
      ? [
          `L${(rig.hipL.x + 4).toFixed(1)} ${(rig.hipL.y + 4).toFixed(1)}`,
          `L${(rig.hipR.x - 4).toFixed(1)} ${(rig.hipR.y + 4).toFixed(1)}`,
        ]
      : [
          `L${(rig.hipL.x + 2).toFixed(1)} ${(rig.hipL.y + 4).toFixed(1)}`,
          `Q${(crotchX - 10).toFixed(1)} ${(crotchY - 2).toFixed(1)} ${crotchX.toFixed(1)} ${crotchY.toFixed(1)}`,
          `Q${(crotchX + 10).toFixed(1)} ${(crotchY - 2).toFixed(1)} ${(rig.hipR.x - 2).toFixed(1)} ${(rig.hipR.y + 4).toFixed(1)}`,
        ];

    return [
      `M${(rig.neckTop.x - 7.4).toFixed(1)} ${(rig.neckTop.y - 5).toFixed(1)}`,
      `C${(rig.neckTop.x - 7.8).toFixed(1)} ${(rig.neckTop.y + 14).toFixed(1)}, ${(rig.neckBase.x - 8.2).toFixed(1)} ${(rig.neckBase.y - 8).toFixed(1)}, ${(rig.neckBase.x - 8.5).toFixed(1)} ${(rig.neckBase.y + 4).toFixed(1)}`,
      `L${(rig.waistL.x + 4).toFixed(1)} ${(rig.waistL.y + 4).toFixed(1)}`,
      ...lowerInner,
      `L${(rig.waistR.x - 4).toFixed(1)} ${(rig.waistR.y + 4).toFixed(1)}`,
      `L${(rig.neckBase.x + 8.5).toFixed(1)} ${(rig.neckBase.y + 4).toFixed(1)}`,
      `C${(rig.neckBase.x + 8.2).toFixed(1)} ${(rig.neckBase.y - 8).toFixed(1)}, ${(rig.neckTop.x + 7.8).toFixed(1)} ${(rig.neckTop.y + 14).toFixed(1)}, ${(rig.neckTop.x + 7.4).toFixed(1)} ${(rig.neckTop.y - 5).toFixed(1)} Z`,
    ].join(' ');
  }

  const lowerArch = hideUpperThighs
    ? [
        `C${(rig.waistL.x - 2).toFixed(1)} ${(rig.waistL.y + 18).toFixed(1)}, ${(rig.hipL.x - 1).toFixed(1)} ${(rig.hipL.y - 12).toFixed(1)}, ${(rig.hipL.x + 3).toFixed(1)} ${(rig.hipL.y + 4).toFixed(1)}`,
        `L${(rig.hipR.x - 3).toFixed(1)} ${(rig.hipR.y + 4).toFixed(1)}`,
        `C${(rig.hipR.x + 1).toFixed(1)} ${(rig.hipR.y - 12).toFixed(1)}, ${(rig.waistR.x + 2).toFixed(1)} ${(rig.waistR.y + 18).toFixed(1)}, ${(rig.waistR.x + 0.5).toFixed(1)} ${(rig.waistR.y + 2).toFixed(1)}`,
      ]
    : [
        `C${(rig.waistL.x - 2.2).toFixed(1)} ${(rig.waistL.y + 17).toFixed(1)}, ${(rig.hipL.x - 1.2).toFixed(1)} ${(rig.hipL.y - 12).toFixed(1)}, ${rig.hipL.x.toFixed(1)} ${(rig.hipL.y + 4).toFixed(1)}`,
        `Q${(rig.hipL.x + 10).toFixed(1)} ${(rig.hipL.y + 14).toFixed(1)} ${crotchX.toFixed(1)} ${crotchY.toFixed(1)}`,
        `Q${(rig.hipR.x - 10).toFixed(1)} ${(rig.hipR.y + 14).toFixed(1)} ${rig.hipR.x.toFixed(1)} ${(rig.hipR.y + 4).toFixed(1)}`,
        `C${(rig.hipR.x + 1.2).toFixed(1)} ${(rig.hipR.y - 12).toFixed(1)}, ${(rig.waistR.x + 2.2).toFixed(1)} ${(rig.waistR.y + 17).toFixed(1)}, ${(rig.waistR.x + 0.5).toFixed(1)} ${(rig.waistR.y + 2).toFixed(1)}`,
      ];

  return [
    `M${(rig.neckTop.x - 7.4).toFixed(1)} ${(rig.neckTop.y - 5).toFixed(1)}`,
    `C${(rig.neckTop.x - 7.8).toFixed(1)} ${(rig.neckTop.y + 14).toFixed(1)}, ${(rig.neckBase.x - 9.8).toFixed(1)} ${(rig.neckBase.y - 9).toFixed(1)}, ${(rig.neckBase.x - 13.5).toFixed(1)} ${(rig.neckBase.y + 1).toFixed(1)}`,
    `Q${(rig.shoulderL.x + 17).toFixed(1)} ${(rig.shoulderL.y - 3).toFixed(1)} ${(rig.shoulderL.x - 0.5).toFixed(1)} ${(rig.shoulderL.y + 3).toFixed(1)}`,
    `C${(rig.shoulderL.x + 4).toFixed(1)} ${(rig.shoulderL.y + 20).toFixed(1)}, ${(rig.bustL.x - 4).toFixed(1)} ${(rig.bustL.y + 4).toFixed(1)}, ${(rig.waistL.x - 0.5).toFixed(1)} ${(rig.waistL.y + 2).toFixed(1)}`,
    ...lowerArch,
    `C${(rig.bustR.x + 4).toFixed(1)} ${(rig.bustR.y + 4).toFixed(1)}, ${(rig.shoulderR.x - 4).toFixed(1)} ${(rig.shoulderR.y + 20).toFixed(1)}, ${(rig.shoulderR.x + 0.5).toFixed(1)} ${(rig.shoulderR.y + 3).toFixed(1)}`,
    `Q${(rig.shoulderR.x - 17).toFixed(1)} ${(rig.shoulderR.y - 3).toFixed(1)} ${(rig.neckBase.x + 13.5).toFixed(1)} ${(rig.neckBase.y + 1).toFixed(1)}`,
    `C${(rig.neckBase.x + 9.8).toFixed(1)} ${(rig.neckBase.y - 9).toFixed(1)}, ${(rig.neckTop.x + 7.8).toFixed(1)} ${(rig.neckTop.y + 14).toFixed(1)}, ${(rig.neckTop.x + 7.4).toFixed(1)} ${(rig.neckTop.y - 5).toFixed(1)} Z`,
  ].join(' ');
}

function buildLegAndFootPath(
  hip: { x: number; y: number },
  crotch: { x: number; y: number },
  knee: { x: number; y: number },
  ankle: { x: number; y: number },
  foot: { x: number; y: number },
  side: -1 | 1,
  hideUpperThigh = false
): string {
  // 膝部与小腿肚人体解剖节律：膝窝微微收束、小腿外腓肠肌偏高(30%)、内侧略低饱满(36%)、纤细脚踝自然衔接足弓
  const shinLen = ankle.y - knee.y;
  const calfOutY = knee.y + shinLen * 0.3;
  const calfInY = knee.y + shinLen * 0.36;
  const calfOutX = knee.x * 0.72 + ankle.x * 0.28 + side * 7.6;
  const calfInX = knee.x * 0.66 + ankle.x * 0.34 - side * 7.2;

  const kneeOutX = knee.x + side * 5.7;
  const kneeInX = knee.x - side * 5.5;
  const ankleOutX = ankle.x + side * 2.9;
  const ankleInX = ankle.x - side * 2.8;

  // 自然微踮高定赤足轮廓（与双腿共用 Outline-Under-Fill，彻底消除脚踝横截断线）
  const footOutMidX = ankle.x * 0.35 + foot.x * 0.65 + side * 3.8;
  const footOutMidY = ankle.y + (foot.y - ankle.y) * 0.62;
  const toeTipX = foot.x - side * 0.6;
  const toeTipY = Math.min(526, foot.y + 1.6);
  const footInMidX = ankle.x * 0.4 + foot.x * 0.6 - side * 3.0;
  const footInMidY = ankle.y + (foot.y - ankle.y) * 0.65;

  const footLoop = [
    `C${(ankleOutX + side * 0.6).toFixed(1)} ${(ankle.y + 8).toFixed(1)}, ${(footOutMidX + side * 0.5).toFixed(1)} ${(footOutMidY - 5).toFixed(1)}, ${footOutMidX.toFixed(1)} ${footOutMidY.toFixed(1)}`,
    `Q${(foot.x + side * 2.6).toFixed(1)} ${(toeTipY - 3).toFixed(1)} ${toeTipX.toFixed(1)} ${toeTipY.toFixed(1)}`,
    `Q${(foot.x - side * 2.6).toFixed(1)} ${(toeTipY - 2).toFixed(1)} ${footInMidX.toFixed(1)} ${footInMidY.toFixed(1)}`,
    `C${(footInMidX + side * 0.5).toFixed(1)} ${(footInMidY - 6).toFixed(1)}, ${(ankleInX + side * 0.4).toFixed(1)} ${(ankle.y + 8).toFixed(1)}, ${ankleInX.toFixed(1)} ${ankle.y.toFixed(1)}`,
  ];

  const shinOut = [
    `C${(kneeOutX - side * 0.5).toFixed(1)} ${(knee.y + 12).toFixed(1)}, ${(calfOutX + side * 0.4).toFixed(1)} ${(calfOutY - 14).toFixed(1)}, ${calfOutX.toFixed(1)} ${calfOutY.toFixed(1)}`,
    `C${(calfOutX - side * 0.6).toFixed(1)} ${(calfOutY + 26).toFixed(1)}, ${(ankleOutX + side * 1.1).toFixed(1)} ${(ankle.y - 22).toFixed(1)}, ${ankleOutX.toFixed(1)} ${ankle.y.toFixed(1)}`,
  ];

  const shinIn = [
    `C${(ankleInX - side * 0.6).toFixed(1)} ${(ankle.y - 22).toFixed(1)}, ${(calfInX - side * 0.2).toFixed(1)} ${(calfInY + 24).toFixed(1)}, ${calfInX.toFixed(1)} ${calfInY.toFixed(1)}`,
    `C${(calfInX + side * 0.6).toFixed(1)} ${(calfInY - 14).toFixed(1)}, ${(kneeInX + side * 0.4).toFixed(1)} ${(knee.y + 10).toFixed(1)}, ${kneeInX.toFixed(1)} ${(knee.y - 1).toFixed(1)}`,
  ];

  if (hideUpperThigh) {
    const startY = knee.y - 38;
    const outerTop = knee.x + side * 6.4;
    const innerTop = knee.x - side * 6.6;
    return [
      `M${outerTop.toFixed(1)} ${startY.toFixed(1)}`,
      `C${(knee.x + side * 6.6).toFixed(1)} ${(knee.y - 20).toFixed(1)}, ${(kneeOutX + side * 0.4).toFixed(1)} ${(knee.y - 10).toFixed(1)}, ${kneeOutX.toFixed(1)} ${(knee.y + 1).toFixed(1)}`,
      ...shinOut,
      ...footLoop,
      ...shinIn,
      `Q${(knee.x - side * 6.2).toFixed(1)} ${(knee.y - 18).toFixed(1)} ${innerTop.toFixed(1)} ${startY.toFixed(1)} Z`,
    ].join(' ');
  }

  // 完整露腿模式：大转子与股外侧肌顺滑承接髋部（零外髋凸角），内收肌弧线优雅收至耻骨弓（零方形裆部横杠）
  const outerHipStartX = hip.x - side * 0.4;
  const outerHipStartY = hip.y + 2;
  const innerCrotchX = crotch.x + side * 1.5;
  const innerCrotchY = crotch.y - 5;
  const thighMidY = (hip.y + knee.y) * 0.5;
  const thighOuterMidX = hip.x * 0.42 + knee.x * 0.58 + side * 5.2;
  const thighInnerMidX = crotch.x * 0.45 + knee.x * 0.55 - side * 3.4;

  return [
    `M${outerHipStartX.toFixed(1)} ${outerHipStartY.toFixed(1)}`,
    `C${(hip.x + side * 1.0).toFixed(1)} ${(hip.y + 34).toFixed(1)}, ${(thighOuterMidX + side * 1.6).toFixed(1)} ${(thighMidY - 12).toFixed(1)}, ${thighOuterMidX.toFixed(1)} ${thighMidY.toFixed(1)}`,
    `C${(thighOuterMidX - side * 1.6).toFixed(1)} ${(thighMidY + 26).toFixed(1)}, ${(kneeOutX + side * 0.2).toFixed(1)} ${(knee.y - 14).toFixed(1)}, ${kneeOutX.toFixed(1)} ${(knee.y + 1).toFixed(1)}`,
    ...shinOut,
    ...footLoop,
    ...shinIn,
    `C${(kneeInX + side * 0.4).toFixed(1)} ${(knee.y - 16).toFixed(1)}, ${(thighInnerMidX - side * 1.2).toFixed(1)} ${(thighMidY + 22).toFixed(1)}, ${thighInnerMidX.toFixed(1)} ${thighMidY.toFixed(1)}`,
    `C${(thighInnerMidX + side * 1.4).toFixed(1)} ${(thighMidY - 26).toFixed(1)}, ${(innerCrotchX - side * 0.8).toFixed(1)} ${(innerCrotchY + 22).toFixed(1)}, ${innerCrotchX.toFixed(1)} ${innerCrotchY.toFixed(1)}`,
    `Q${((outerHipStartX + innerCrotchX) * 0.5).toFixed(1)} ${(hip.y - 6).toFixed(1)} ${outerHipStartX.toFixed(1)} ${outerHipStartY.toFixed(1)} Z`,
  ].join(' ');
}

export function renderUnifiedMannequin(
  rig: CouturePoseRig,
  palette: CoutureColorway,
  inkWidth: number,
  occlusion?: CoutureMannequinOcclusion
): string {
  const fine = inkWidth * 0.54;
  const outerW = (fine * 2).toFixed(2);
  const ink = escapeXml(palette.ink);
  const skin = escapeXml(palette.skin);
  const hideShoulders = occlusion?.shoulders === true;
  const hideUpperArms = occlusion?.upperArms === true;
  const hideUpperThighs = occlusion?.upperThighs === true;

  const crotch = {
    x: (rig.hipL.x + rig.hipR.x) * 0.5 + rig.sway * 0.14,
    y: (rig.hipL.y + rig.hipR.y) * 0.5 + 17,
  };

  const paths = [
    buildLegAndFootPath(rig.hipL, crotch, rig.kneeL, rig.ankleL, rig.footL, -1, hideUpperThighs),
    buildLegAndFootPath(rig.hipR, crotch, rig.kneeR, rig.ankleR, rig.footR, 1, hideUpperThighs),
    buildTorsoPath(rig, hideShoulders, hideUpperThighs),
    buildArmPath(rig.shoulderL, rig.elbowL, rig.wristL, -1, rig.handModeL ?? 'relaxed', hideUpperArms),
    buildArmPath(rig.shoulderR, rig.elbowR, rig.wristR, 1, rig.handModeR ?? 'relaxed', hideUpperArms),
  ];

  const midShY = (rig.shoulderL.y + rig.shoulderR.y) * 0.5;
  const collarboneSvg = hideShoulders
    ? ''
    : `
        <path d="M${(rig.neckBase.x - 24).toFixed(1)} ${(rig.shoulderL.y + 10).toFixed(1)} Q${(rig.neckBase.x - 10).toFixed(1)} ${(midShY + 15).toFixed(1)} ${(rig.neckBase.x - 2.5).toFixed(1)} ${(midShY + 12).toFixed(1)}" fill="none" stroke="${ink}" stroke-opacity="0.38" stroke-width="${(inkWidth * 0.42).toFixed(2)}" stroke-linecap="round"/>
        <path d="M${(rig.neckBase.x + 24).toFixed(1)} ${(rig.shoulderR.y + 10).toFixed(1)} Q${(rig.neckBase.x + 10).toFixed(1)} ${(midShY + 15).toFixed(1)} ${(rig.neckBase.x + 2.5).toFixed(1)} ${(midShY + 12).toFixed(1)}" fill="none" stroke="${ink}" stroke-opacity="0.38" stroke-width="${(inkWidth * 0.42).toFixed(2)}" stroke-linecap="round"/>
        <path d="M${(rig.shoulderL.x + 9).toFixed(1)} ${(rig.shoulderL.y + 22).toFixed(1)} Q${(rig.shoulderL.x + 10).toFixed(1)} ${(rig.shoulderL.y + 30).toFixed(1)} ${(rig.shoulderL.x + 12).toFixed(1)} ${(rig.shoulderL.y + 36).toFixed(1)}" fill="none" stroke="${ink}" stroke-opacity="0.28" stroke-width="${(inkWidth * 0.38).toFixed(2)}" stroke-linecap="round"/>
        <path d="M${(rig.shoulderR.x - 9).toFixed(1)} ${(rig.shoulderR.y + 22).toFixed(1)} Q${(rig.shoulderR.x - 10).toFixed(1)} ${(rig.shoulderR.y + 30).toFixed(1)} ${(rig.shoulderR.x - 12).toFixed(1)} ${(rig.shoulderR.y + 36).toFixed(1)}" fill="none" stroke="${ink}" stroke-opacity="0.28" stroke-width="${(inkWidth * 0.38).toFixed(2)}" stroke-linecap="round"/>
      `;

  // 骨盆腹股沟轻线与膝盖骨速写弧线（仅在素白底模/露腿状态绘制，避免穿透长裙）
  const kneeAndPelvisSvg = hideUpperThighs
    ? ''
    : `
        <path d="M${(rig.hipL.x + 8).toFixed(1)} ${(rig.hipL.y - 2).toFixed(1)} Q${(crotch.x - 8).toFixed(1)} ${(crotch.y - 6).toFixed(1)} ${(crotch.x - 1.5).toFixed(1)} ${(crotch.y - 1).toFixed(1)}" fill="none" stroke="${ink}" stroke-opacity="0.2" stroke-width="${(inkWidth * 0.34).toFixed(2)}" stroke-linecap="round"/>
        <path d="M${(rig.hipR.x - 8).toFixed(1)} ${(rig.hipR.y - 2).toFixed(1)} Q${(crotch.x + 8).toFixed(1)} ${(crotch.y - 6).toFixed(1)} ${(crotch.x + 1.5).toFixed(1)} ${(crotch.y - 1).toFixed(1)}" fill="none" stroke="${ink}" stroke-opacity="0.2" stroke-width="${(inkWidth * 0.34).toFixed(2)}" stroke-linecap="round"/>
        <path d="M${(rig.kneeL.x - 2.4).toFixed(1)} ${(rig.kneeL.y - 4.5).toFixed(1)} Q${(rig.kneeL.x - 3.2).toFixed(1)} ${(rig.kneeL.y + 0.5).toFixed(1)} ${(rig.kneeL.x - 1.8).toFixed(1)} ${(rig.kneeL.y + 4.5).toFixed(1)}" fill="none" stroke="${ink}" stroke-opacity="0.28" stroke-width="${(inkWidth * 0.34).toFixed(2)}" stroke-linecap="round"/>
        <path d="M${(rig.kneeL.x + 2.4).toFixed(1)} ${(rig.kneeL.y - 3.5).toFixed(1)} Q${(rig.kneeL.x + 3.0).toFixed(1)} ${(rig.kneeL.y + 0.8).toFixed(1)} ${(rig.kneeL.x + 1.8).toFixed(1)} ${(rig.kneeL.y + 4.2).toFixed(1)}" fill="none" stroke="${ink}" stroke-opacity="0.22" stroke-width="${(inkWidth * 0.32).toFixed(2)}" stroke-linecap="round"/>
        <path d="M${(rig.kneeR.x + 2.4).toFixed(1)} ${(rig.kneeR.y - 4.5).toFixed(1)} Q${(rig.kneeR.x + 3.2).toFixed(1)} ${(rig.kneeR.y + 0.5).toFixed(1)} ${(rig.kneeR.x + 1.8).toFixed(1)} ${(rig.kneeR.y + 4.5).toFixed(1)}" fill="none" stroke="${ink}" stroke-opacity="0.28" stroke-width="${(inkWidth * 0.34).toFixed(2)}" stroke-linecap="round"/>
        <path d="M${(rig.kneeR.x - 2.4).toFixed(1)} ${(rig.kneeR.y - 3.5).toFixed(1)} Q${(rig.kneeR.x - 3.0).toFixed(1)} ${(rig.kneeR.y + 0.8).toFixed(1)} ${(rig.kneeR.x - 1.8).toFixed(1)} ${(rig.kneeR.y + 4.2).toFixed(1)}" fill="none" stroke="${ink}" stroke-opacity="0.22" stroke-width="${(inkWidth * 0.32).toFixed(2)}" stroke-linecap="round"/>
      `;

  return `
    <g id="croquis-unified-mannequin">
      <g fill="${ink}" stroke="${ink}" stroke-width="${outerW}" stroke-linejoin="round" stroke-linecap="round">
        ${paths.map((d) => `<path d="${d}"/>`).join('')}
      </g>
      <g fill="${skin}" stroke="none">
        ${paths.map((d) => `<path d="${d}"/>`).join('')}
      </g>
      <g id="croquis-anatomy-lines">
        <path d="M${(rig.neckTop.x - 5.2).toFixed(1)} ${(rig.neckTop.y + 1).toFixed(1)} Q${(rig.neckTop.x + 1.5).toFixed(1)} ${(rig.neckTop.y + 9).toFixed(1)} ${(rig.neckBase.x + 8.5).toFixed(1)} ${(rig.neckBase.y + 2).toFixed(1)} L${(rig.neckTop.x + 6.5).toFixed(1)} ${(rig.neckTop.y - 3).toFixed(1)} Z" fill="#9a6b52" fill-opacity="0.18"/>
        ${collarboneSvg}
        ${kneeAndPelvisSvg}
      </g>
    </g>
  `;
}

export function renderCroquisHead(
  rig: CouturePoseRig,
  palette: CoutureColorway,
  inkWidth: number
): string {
  const fine = (inkWidth * 0.54).toFixed(2);
  const { headCx: cx, headCy: cy, headRx: rx, headRy: ry, headTiltDeg } = rig;
  return `
    <g id="croquis-head" transform="rotate(${headTiltDeg.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})">
      <ellipse cx="${(cx - rx + 0.5).toFixed(1)}" cy="${(cy + 2).toFixed(1)}" rx="2.4" ry="4.5" fill="${escapeXml(palette.skin)}" stroke="${escapeXml(palette.ink)}" stroke-width="${(inkWidth * 0.42).toFixed(2)}"/>
      <ellipse cx="${(cx + rx - 0.5).toFixed(1)}" cy="${(cy + 2).toFixed(1)}" rx="2.4" ry="4.5" fill="${escapeXml(palette.skin)}" stroke="${escapeXml(palette.ink)}" stroke-width="${(inkWidth * 0.42).toFixed(2)}"/>
      <path d="M${(cx - rx).toFixed(1)} ${(cy - 3).toFixed(1)} C${(cx - rx).toFixed(1)} ${(cy - ry - 2).toFixed(1)}, ${(cx + rx).toFixed(1)} ${(cy - ry - 2).toFixed(1)}, ${(cx + rx).toFixed(1)} ${(cy - 3).toFixed(1)} C${(cx + rx - 1).toFixed(1)} ${(cy + 9).toFixed(1)}, ${(cx + 6.5).toFixed(1)} ${(cy + ry).toFixed(1)}, ${cx.toFixed(1)} ${(cy + ry).toFixed(1)} C${(cx - 6.5).toFixed(1)} ${(cy + ry).toFixed(1)}, ${(cx - rx + 1).toFixed(1)} ${(cy + 9).toFixed(1)}, ${(cx - rx).toFixed(1)} ${(cy - 3).toFixed(1)} Z" fill="${escapeXml(palette.skin)}" stroke="${escapeXml(palette.ink)}" stroke-width="${fine}"/>
      <ellipse cx="${(cx - 6.8).toFixed(1)}" cy="${(cy + 4.5).toFixed(1)}" rx="3.8" ry="2.2" fill="#d4726a" fill-opacity="0.16"/>
      <ellipse cx="${(cx + 6.8).toFixed(1)}" cy="${(cy + 4.5).toFixed(1)}" rx="3.8" ry="2.2" fill="#d4726a" fill-opacity="0.16"/>
      <path d="M${(cx - 9.2).toFixed(1)} ${(cy - 1.5).toFixed(1)} Q${(cx - 5.2).toFixed(1)} ${(cy - 3.6).toFixed(1)} ${(cx - 2).toFixed(1)} ${(cy - 2.1).toFixed(1)}" fill="none" stroke="${escapeXml(palette.ink)}" stroke-opacity="0.34" stroke-width="0.7" stroke-linecap="round"/>
      <path d="M${(cx + 2).toFixed(1)} ${(cy - 2.1).toFixed(1)} Q${(cx + 5.2).toFixed(1)} ${(cy - 3.6).toFixed(1)} ${(cx + 9.2).toFixed(1)} ${(cy - 1.5).toFixed(1)}" fill="none" stroke="${escapeXml(palette.ink)}" stroke-opacity="0.34" stroke-width="0.7" stroke-linecap="round"/>
      <path d="M${(cx - 3.4).toFixed(1)} ${(cy + 11.2).toFixed(1)} Q${cx.toFixed(1)} ${(cy + 13.0).toFixed(1)} ${(cx + 3.4).toFixed(1)} ${(cy + 11.2).toFixed(1)}" fill="none" stroke="${escapeXml(palette.accent)}" stroke-opacity="0.62" stroke-width="1.05" stroke-linecap="round"/>
    </g>
  `;
}

export function renderDraftGuides(rig: CouturePoseRig, palette: CoutureColorway): string {
  const ticks = Array.from({ length: 11 }, (_, i) => {
    const y = 70 + i * 45;
    return `<line x1="26" y1="${y}" x2="38" y2="${y}" stroke="${escapeXml(palette.ink)}" stroke-opacity="0.22" stroke-width="0.8"/><text x="21" y="${y + 3}" text-anchor="end" font-family="serif" font-size="8" fill="${escapeXml(palette.ink)}" fill-opacity="0.34">${i}</text>`;
  }).join('');
  return `
    <g id="croquis-guides">
      <line x1="32" y1="70" x2="32" y2="520" stroke="${escapeXml(palette.ink)}" stroke-opacity="0.14" stroke-width="0.7" stroke-dasharray="2 3"/>
      ${ticks}
      <line x1="${rig.neckBase.x.toFixed(1)}" y1="58" x2="${rig.neckBase.x.toFixed(1)}" y2="528" stroke="${escapeXml(palette.ink)}" stroke-opacity="0.12" stroke-width="0.8" stroke-dasharray="4 4"/>
    </g>
  `;
}

export interface CoutureRigBindingOverlay {
  rightHandVisible?: boolean;
  leftHandVisible?: boolean;
  hasBackHalo?: boolean;
  headBoundLabel?: string;
  rightPropLabel?: string;
  leftPropLabel?: string;
}

/** 绘制 JSON 骨骼关节点、连线、挂点锚框与安全区域边界 */
export function renderRigJointOverlay(
  rig: CouturePoseRig,
  bindingOverlay?: CoutureRigBindingOverlay
): string {
  const accent = '#1D4ED8';
  const socketTeal = '#0F766E';
  const mutedSlate = '#64748B';
  const rightHandOk = bindingOverlay?.rightHandVisible !== false;
  const leftHandOk = bindingOverlay?.leftHandVisible !== false;
  const hasBackHalo = bindingOverlay?.hasBackHalo === true;

  const bones: Array<[{ x: number; y: number }, { x: number; y: number }]> = [
    [rig.neckTop, rig.neckBase],
    [rig.neckBase, rig.shoulderL],
    [rig.neckBase, rig.shoulderR],
    [rig.shoulderL, rig.elbowL],
    [rig.elbowL, rig.wristL],
    [rig.shoulderR, rig.elbowR],
    [rig.elbowR, rig.wristR],
    [rig.neckBase, { x: (rig.waistL.x + rig.waistR.x) * 0.5, y: (rig.waistL.y + rig.waistR.y) * 0.5 }],
    [rig.waistL, rig.waistR],
    [rig.waistL, rig.hipL],
    [rig.waistR, rig.hipR],
    [rig.hipL, rig.kneeL],
    [rig.kneeL, rig.ankleL],
    [rig.hipR, rig.kneeR],
    [rig.kneeR, rig.ankleR],
  ];

  const joints: Array<{ label: string; x: number; y: number; dx: number; dy: number }> = [
    { label: 'head', x: rig.headCx, y: rig.headCy, dx: 20, dy: 3 },
    { label: 'neckBase', x: rig.neckBase.x, y: rig.neckBase.y, dx: 12, dy: -4 },
    { label: 'shoulderL', x: rig.shoulderL.x, y: rig.shoulderL.y, dx: -52, dy: -6 },
    { label: 'shoulderR', x: rig.shoulderR.x, y: rig.shoulderR.y, dx: 8, dy: -6 },
    { label: 'elbowL', x: rig.elbowL.x, y: rig.elbowL.y, dx: -40, dy: 3 },
    { label: 'wristL', x: rig.wristL.x, y: rig.wristL.y, dx: -40, dy: 4 },
    { label: 'wristR', x: rig.wristR.x, y: rig.wristR.y, dx: 10, dy: 4 },
    { label: 'waist', x: (rig.waistL.x + rig.waistR.x) * 0.5, y: rig.waistL.y, dx: 28, dy: 3 },
    { label: 'hipL', x: rig.hipL.x, y: rig.hipL.y, dx: -30, dy: 4 },
    { label: 'hipR', x: rig.hipR.x, y: rig.hipR.y, dx: 8, dy: 4 },
    { label: 'ankleL', x: rig.ankleL.x, y: rig.ankleL.y, dx: -42, dy: 3 },
    { label: 'ankleR', x: rig.ankleR.x, y: rig.ankleR.y, dx: 8, dy: 3 },
  ];

  const wristSocketRing = (pt: { x: number; y: number }, visible: boolean) =>
    visible
      ? `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="8.2" fill="none" stroke="${socketTeal}" stroke-width="1.25" stroke-opacity="0.85"/>`
      : `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="8.2" fill="none" stroke="${mutedSlate}" stroke-width="1.15" stroke-dasharray="2.5 2"/>`;

  const haloZoneArc = hasBackHalo
    ? `<ellipse cx="${rig.headCx.toFixed(1)}" cy="${(rig.headCy + 6).toFixed(1)}" rx="64" ry="52" fill="none" stroke="#B45309" stroke-width="1.1" stroke-opacity="0.55" stroke-dasharray="4 3"/>`
    : '';

  return `
    <g id="croquis-rig-overlay" font-family="ui-monospace, SFMono-Regular, monospace" style="pointer-events:none;">
      ${haloZoneArc}
      <circle cx="${rig.headCx.toFixed(1)}" cy="${(rig.headCy - 4).toFixed(1)}" r="18.5" fill="none" stroke="${socketTeal}" stroke-width="1.1" stroke-opacity="0.65" stroke-dasharray="3 2.5"/>
      ${bones
        .map(
          ([a, b]) =>
            `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${accent}" stroke-width="1.35" stroke-opacity="0.72" stroke-dasharray="3 2.5"/>`
        )
        .join('')}
      ${wristSocketRing(rig.wristL, leftHandOk)}
      ${wristSocketRing(rig.wristR, rightHandOk)}
      ${joints
        .map(
          (j) =>
            `<circle cx="${j.x.toFixed(1)}" cy="${j.y.toFixed(1)}" r="3.4" fill="#FFFFFF" stroke="${accent}" stroke-width="1.6"/>` +
            `<text x="${(j.x + j.dx).toFixed(1)}" y="${(j.y + j.dy).toFixed(1)}" font-size="8.5" fill="${accent}" font-weight="600">${j.label}</text>`
        )
        .join('')}
    </g>
  `;
}
