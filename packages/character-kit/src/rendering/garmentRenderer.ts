import type { SvgDefsRegistry } from '@vectorkit/vector-core';
import type {
  CharacterPalette,
  GarmentBlueprint,
  GarmentBuilder,
  PoseRig,
} from '../types';
import { renderUnifiedTopWithArms } from './garments/armLayers';
import { renderAlineMidiSkirt, renderMamianSkirt, renderPleatedMiniSkirt } from './garments/skirts';
import { buildTorsoPath } from './garments/torsoCut';
import { renderExposedMidriffBridge, renderTrousers } from './garments/trousers';

export {
  renderTrousers,
  renderPleatedMiniSkirt,
  renderAlineMidiSkirt,
  renderMamianSkirt,
  renderUnifiedTopWithArms,
  buildTorsoPath,
};

/** 从数据层传入的 GarmentBuilder 蓝图合成完整服装 SVG，并将 clipPath 提升至顶层 defs */
export function renderGarmentFromBlueprint(
  builder: GarmentBuilder,
  rig: PoseRig,
  palette: CharacterPalette,
  isPortraitBust: boolean,
  defs?: SvgDefsRegistry
): string {
  const bp: GarmentBlueprint = builder(palette, isPortraitBust, rig.metrics);
  const torsoPath = buildTorsoPath(bp.cut, rig, isPortraitBust, bp.coatBottom ?? 318);

  return `
    ${bp.cut === 'crop' ? renderExposedMidriffBridge(rig, palette, isPortraitBust) : ''}
    ${!isPortraitBust && bp.hasTrousers ? renderTrousers(rig, bp.trouserFill, palette, bp.trouserRise ?? 'regular') : ''}
    ${!isPortraitBust && bp.skirtOverlay ? bp.skirtOverlay(rig, palette) : ''}
    ${renderUnifiedTopWithArms({
      rig,
      torsoPath,
      torsoFill: bp.torsoFill,
      sleeveFill: bp.sleeveFill,
      palette,
      shortSleeve: bp.shortSleeve,
      collarOverlay: bp.collarOverlay,
      interiorDetails: bp.details,
      defs,
    })}
    ${!isPortraitBust && bp.beltOverlay ? bp.beltOverlay(rig, palette) : ''}
  `;
}
