import type { SeededPrng } from '../types/generator';

/**
 * 确定性伪随机数生成器（FNV-1a 字符串哈希 + Mulberry32 状态机）
 * 设计说明：
 * - 零外部依赖，完全替代 @dicebear/core 内置的 PRNG 机制；
 * - 相同 seed 在浏览器、Node、构建脚本中输出完全一致的随机序列。
 */

export function hashSeedToUint32(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * 为单次渲染生成确定性且互不冲突的 SVG <defs> ID 命名空间前缀
 * 确保同一页面内并存多个内联 SVG 时，渐变、滤镜与裁切蒙版 ID 不会发生碰撞。
 */
export function createScopedIdPrefix(namespace: string, seed = ''): string {
  const safeNs =
    namespace
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '')
      .slice(0, 6) || 'vk';
  const hash = hashSeedToUint32(`${namespace}:${seed}`).toString(36);
  return `${safeNs}-${hash}`;
}

export function createSeededPrng(seed = ''): SeededPrng {
  let state = hashSeedToUint32(seed);

  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  return {
    seed,
    next,
    integer(min: number, max: number): number {
      if (max <= min) return min;
      return min + Math.floor(next() * (max - min + 1));
    },
    bool(likelihood = 50): boolean {
      const clamped = Math.max(0, Math.min(100, likelihood));
      if (clamped <= 0) return false;
      if (clamped >= 100) return true;
      return next() * 100 < clamped;
    },
    pick<T>(items: readonly T[], fallback: T): T {
      if (!items || items.length === 0) return fallback;
      const index = Math.floor(next() * items.length);
      return items[index] ?? fallback;
    },
  };
}
