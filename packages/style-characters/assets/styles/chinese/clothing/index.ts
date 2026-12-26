import type { GarmentBuilder } from '@vectorkit/character-kit';
import {
  CHINESE_ROBE_DRESS_GARMENTS,
  type ChineseRobeDressId,
} from './robesAndDresses';
import { CHINESE_TOP_GARMENTS, type ChineseTopId } from './tops';

export type ChineseClothingId = ChineseTopId | ChineseRobeDressId;

export const CHINESE_GARMENT_BUILDERS: Record<ChineseClothingId, GarmentBuilder> = {
  ...CHINESE_TOP_GARMENTS,
  ...CHINESE_ROBE_DRESS_GARMENTS,
};
