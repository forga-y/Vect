import type { GarmentBuilder } from '@vectorkit/character-kit';
import { URBAN_OUTERWEAR_GARMENTS, type UrbanOuterwearId } from './outerwear';
import { URBAN_TOP_GARMENTS, type UrbanTopId } from './tops';

export type UrbanClothingId = UrbanTopId | UrbanOuterwearId;

export const URBAN_GARMENT_BUILDERS: Record<UrbanClothingId, GarmentBuilder> = {
  ...URBAN_TOP_GARMENTS,
  ...URBAN_OUTERWEAR_GARMENTS,
};
