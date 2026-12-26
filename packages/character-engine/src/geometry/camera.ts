import type { CharacterCameraSpec, CharacterFramingId } from '../types';

/**
 * 人物画幅相机视口规范（Camera Framing Contract）
 * 核心设计原则：
 * - 半身特写（portrait）与全身立绘（figure）共享同一套角色世界坐标系（World Space）与完整骨骼模型；
 * - 切换半身 / 全身只改变 SVG `viewBox` 相机取景框，不重新捏脸或更改头身比例，确保缩放切换连贯自然。
 */
export const CHARACTER_CAMERA_SPECS: Record<CharacterFramingId, CharacterCameraSpec> = {
  portrait: {
    id: 'portrait',
    label: '半身特写',
    viewBox: '-10 6 220 220',
    aspectDimensionsLabel: '220×220',
  },
  figure: {
    id: 'figure',
    label: '全身立绘',
    viewBox: '-124 -4 448 448',
    aspectDimensionsLabel: '448×448',
  },
};

/** 统一角色世界坐标系的头身缩放比例（半身与全身严格保持一致，避免切换时头部跳变） */
export const UNIFIED_CHARACTER_HEAD_SCALE = 0.88;

export function resolveCharacterCamera(
  framing: CharacterFramingId = 'figure'
): CharacterCameraSpec {
  return CHARACTER_CAMERA_SPECS[framing] ?? CHARACTER_CAMERA_SPECS.figure;
}
