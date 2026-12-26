import { fmt } from '../geometry/math';
import type {
  AssetAnchorId,
  CharacterPalette,
  PoseRig,
  SvgTemplateAssetSpec,
} from '../types';

/**
 * 声明式 SVG Token 模板渲染器（Hybrid Pipeline 的 B 类管线）
 * 作用：
 * - 允许纯矢量片段以 `{{ink}}` / `{{clothingPrimary}}` / `{{accessory}}` / `{{strokeWidth}}` 等占位符定义；
 * - 运行时自动注入当前 RenderMode（彩稿 / 白模 / 墨线稿）调色板，并按 Anchor 挂载到骨骼节点上；
 * - 大幅降低新增饰品、五官、发饰与手持道具的接入成本。
 */
export function renderSvgTemplate(
  template: string,
  palette: CharacterPalette
): string {
  const isSketch = palette.mode === 'lineSketch';
  const tokens: Record<string, string> = {
    ink: palette.ink,
    secondaryInk: palette.secondaryInk,
    skin: palette.skin,
    skinShadow: palette.skinShadow,
    hair: palette.hair,
    hairHighlight: palette.hairHighlight,
    clothingPrimary: palette.clothingPrimary,
    clothingSecondary: palette.clothingSecondary,
    shoe: palette.shoe,
    accessory: isSketch ? '#ffffff' : palette.accessory,
    glasses: palette.glasses,
    strokeWidth: String(palette.strokeWidth),
    detailStrokeWidth: String(palette.detailStrokeWidth),
  };

  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => tokens[key] ?? '');
}

/** 根据资产声明的 Socket 锚点自动包覆骨骼坐标变换 */
export function wrapWithAnchorTransform(
  svgFragment: string,
  anchor: AssetAnchorId,
  rig: PoseRig
): string {
  if (!svgFragment.trim()) return '';

  switch (anchor) {
    case 'propAnchor':
      return `<g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)}) rotate(${fmt(rig.propAngle)})">${svgFragment}</g>`;
    case 'neck': {
      const dx = fmt(rig.neckBase.x - 100);
      const dy = fmt(rig.neckBase.y - 140);
      return `<g transform="translate(${dx}, ${dy}) rotate(${fmt(rig.spineLean)}, 100, 140)">${svgFragment}</g>`;
    }
    case 'torso': {
      const dx = fmt(rig.neckBase.x - 100);
      const dy = fmt(rig.neckBase.y - 140);
      return `<g transform="translate(${dx}, ${dy}) rotate(${fmt(rig.spineLean)}, 100, 140)">${svgFragment}</g>`;
    }
    case 'ankle':
      return `
        <g transform="translate(${fmt(rig.ankleL.x)}, ${fmt(rig.ankleL.y)}) rotate(${fmt(rig.footAngleL)}) scale(-1, 1)">${svgFragment}</g>
        <g transform="translate(${fmt(rig.ankleR.x)}, ${fmt(rig.ankleR.y)}) rotate(${fmt(rig.footAngleR)})">${svgFragment}</g>
      `;
    case 'head':
    case 'face':
    case 'crown':
    case 'ears':
    case 'pelvis':
    default:
      // 头部族部件已统一在 headGroup 的 headTransform 空间内渲染
      return svgFragment;
  }
}

export function renderTemplateAssetLayers(
  spec: SvgTemplateAssetSpec,
  palette: CharacterPalette,
  rig?: PoseRig
): { back: string; front: string } {
  const rawBack = spec.backTemplate ? renderSvgTemplate(spec.backTemplate, palette) : '';
  const rawFront = renderSvgTemplate(spec.frontTemplate, palette);

  if (!rig) {
    return { back: rawBack, front: rawFront };
  }

  return {
    back: wrapWithAnchorTransform(rawBack, spec.anchor, rig),
    front: wrapWithAnchorTransform(rawFront, spec.anchor, rig),
  };
}
