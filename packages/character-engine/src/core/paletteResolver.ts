import type { CharacterPalette, OutlineMode, RenderMode } from '../types';

/**
 * 解析角色渲染调色板（正交支持 精绘彩稿 / 素白白模 / 矢量墨线稿 与 描边模式 ink/soft/none）
 */
export function resolveCharacterPalette(params: {
  mode: RenderMode;
  outlineMode?: OutlineMode;
  strokeScale?: number;
  skinColor: string;
  hairColor: string;
  clothingColor: string;
  shoeColor: string;
  accessoryColor: string;
  glassesColor: string;
  inkColor: string;
}): CharacterPalette {
  const requestedOutline: OutlineMode = params.outlineMode ?? 'ink';
  const scale =
    typeof params.strokeScale === 'number'
      ? params.strokeScale
      : requestedOutline === 'none'
      ? 0
      : requestedOutline === 'soft'
      ? 0.86
      : 1;

  if (params.mode === 'clayWhite') {
    return {
      mode: 'clayWhite',
      outlineMode: 'ink',
      strokeScale: 1,
      ink: '#3f3f46',
      secondaryInk: '#71717a',
      skin: '#f6f5f1',
      skinShadow: '#e2dfd7',
      hair: '#eae8e1',
      hairHighlight: '#ffffff',
      clothingPrimary: '#efede7',
      clothingSecondary: '#e2dfd7',
      shoe: '#dad6cd',
      accessory: '#d4d4d8',
      glasses: '#52525b',
      strokeWidth: 2.9,
      detailStrokeWidth: 2.3,
    };
  }

  if (params.mode === 'lineSketch') {
    return {
      mode: 'lineSketch',
      outlineMode: 'ink',
      strokeScale: 1,
      ink: '#18181b',
      secondaryInk: '#52525b',
      skin: '#ffffff',
      skinShadow: 'none',
      hair: '#ffffff',
      hairHighlight: 'none',
      clothingPrimary: '#ffffff',
      clothingSecondary: '#ffffff',
      shoe: '#ffffff',
      accessory: '#ffffff',
      glasses: '#18181b',
      strokeWidth: 3.0,
      detailStrokeWidth: 2.4,
    };
  }

  // 扁平纯色块流派（outlineMode === 'none'）：消除外框描边，仅保留极简五官线宽
  if (requestedOutline === 'none') {
    return {
      mode: 'characterColor',
      outlineMode: 'none',
      strokeScale: 0,
      ink: `#${params.inkColor}`,
      secondaryInk: `#${params.inkColor}`,
      skin: `#${params.skinColor}`,
      skinShadow: `#${params.inkColor}`,
      hair: `#${params.hairColor}`,
      hairHighlight: '#ffffff',
      clothingPrimary: `#${params.clothingColor}`,
      clothingSecondary: '#f4f4f5',
      shoe: `#${params.shoeColor}`,
      accessory: `#${params.accessoryColor}`,
      glasses: `#${params.glassesColor}`,
      strokeWidth: 0,
      detailStrokeWidth: 1.65,
    };
  }

  return {
    mode: 'characterColor',
    outlineMode: requestedOutline,
    strokeScale: scale,
    ink: `#${params.inkColor}`,
    secondaryInk: `#${params.inkColor}`,
    skin: `#${params.skinColor}`,
    skinShadow: `#${params.inkColor}`,
    hair: `#${params.hairColor}`,
    hairHighlight: '#ffffff',
    clothingPrimary: `#${params.clothingColor}`,
    clothingSecondary: '#ffffff',
    shoe: `#${params.shoeColor}`,
    accessory: `#${params.accessoryColor}`,
    glasses: `#${params.glassesColor}`,
    strokeWidth: Number((2.75 * scale).toFixed(2)),
    detailStrokeWidth: Number((2.15 * scale).toFixed(2)),
  };
}

