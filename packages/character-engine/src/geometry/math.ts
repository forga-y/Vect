import type { Point2D } from '../types';

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function lerpPoint(a: Point2D, b: Point2D, t: number): Point2D {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  };
}

export function rotateAround(p: Point2D, origin: Point2D, angleDeg: number): Point2D {
  if (angleDeg === 0) return { ...p };
  const r = degToRad(angleDeg);
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  const dx = p.x - origin.x;
  const dy = p.y - origin.y;
  return {
    x: origin.x + dx * cos - dy * sin,
    y: origin.y + dx * sin + dy * cos,
  };
}

export function limbEnd(start: Point2D, len: number, outwardDeg: number, side: -1 | 1): Point2D {
  const rad = degToRad(outwardDeg);
  return {
    x: start.x + side * Math.sin(rad) * len,
    y: start.y + Math.cos(rad) * len,
  };
}

export function forearmAngleDeg(elbow: Point2D, wrist: Point2D): number {
  return (Math.atan2(wrist.y - elbow.y, wrist.x - elbow.x) * 180) / Math.PI - 90;
}

export function fmt(n: number, digits = 1): string {
  return n.toFixed(digits);
}

/** 根据矢量路径生成确定性 ClipPath ID，保证多角色并存时不发生 SVG ID 冲突 */
export function hashPathId(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `tc-${(h >>> 0).toString(36)}`;
}
