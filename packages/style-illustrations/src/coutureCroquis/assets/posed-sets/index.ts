import type { CoutureOutfitSetId, PosedOutfitRenderer } from '../../types';
import { renderAzureFurPleat } from './azureFurPleat';
import { renderCloudCapeMamian } from './cloudCapeMamian';
import { renderMossVelvetFeather } from './mossVelvetFeather';
import { renderScallopMermaid } from './scallopMermaid';

/**
 * 整套定姿高定服装注册表
 * 扩展新服装只需新增 posed-sets/*.ts、在此注册一行并在 manifests/assets.json 声明元数据。
 */
export const POSED_OUTFIT_REGISTRY: Record<CoutureOutfitSetId, PosedOutfitRenderer> = {
  cloudCapeMamian: renderCloudCapeMamian,
  azureFurPleat: renderAzureFurPleat,
  scallopMermaid: renderScallopMermaid,
  mossVelvetFeather: renderMossVelvetFeather,
};
