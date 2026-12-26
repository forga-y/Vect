import { clamp } from '../geometry/math';
import type { Point2D } from '../types';

export const GROUND_ANKLE_Y = 406;

/**
 * 二段式腿部解析 IK 求解器
 * 与标准站地高度 GROUND_ANKLE_Y 对齐，保证不同腿长与抬腿姿态下膝关节弯曲方向一致。
 */
export function solveLegIK(params: {
  socket: Point2D;
  ankleX: number;
  liftY?: number;
  kneeOutSign: -1 | 1;
}): { knee: Point2D; ankle: Point2D } {
  const liftY = params.liftY ?? 0;
  const targetAnkle: Point2D = {
    x: params.ankleX,
    y: GROUND_ANKLE_Y - liftY,
  };

  const dx = targetAnkle.x - params.socket.x;
  const dy = targetAnkle.y - params.socket.y;
  const rawDist = Math.hypot(dx, dy) || 1;
  const segLen = liftY === 0 ? Math.max(73.5, rawDist * 0.5 + 0.08) : 74.2;
  const thighLen = segLen;
  const shinLen = segLen;
  const maxReach = thighLen + shinLen - 0.1;
  const minReach = Math.abs(thighLen - shinLen) + 6;
  const dist = clamp(rawDist, minReach, maxReach);

  const ux = dx / rawDist;
  const uy = dy / rawDist;
  const ankle: Point2D =
    rawDist > maxReach
      ? { x: params.socket.x + ux * maxReach, y: params.socket.y + uy * maxReach }
      : targetAnkle;

  const cosAlpha = clamp(
    (thighLen * thighLen + dist * dist - shinLen * shinLen) / (2 * thighLen * dist),
    -1,
    1
  );
  const alpha = Math.acos(cosAlpha);
  const baseAngle = Math.atan2(uy, ux);

  const candA: Point2D = {
    x: params.socket.x + Math.cos(baseAngle + alpha) * thighLen,
    y: params.socket.y + Math.sin(baseAngle + alpha) * thighLen,
  };
  const candB: Point2D = {
    x: params.socket.x + Math.cos(baseAngle - alpha) * thighLen,
    y: params.socket.y + Math.sin(baseAngle - alpha) * thighLen,
  };
  const knee =
    params.kneeOutSign < 0
      ? candA.x <= candB.x
        ? candA
        : candB
      : candA.x >= candB.x
      ? candA
      : candB;

  return { knee, ankle };
}
