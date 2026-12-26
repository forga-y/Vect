import type { AssetManifestEntry } from '@vectorkit/character-kit';
import rawManifest from './assets.manifest.json';

/** 底层可复用 SVG 素材总清单（单一事实来源） */
export const CHARACTER_ASSET_MANIFEST = rawManifest as AssetManifestEntry[];

export function getManifestEntry(
  slot: AssetManifestEntry['slot'],
  id: string
): AssetManifestEntry | undefined {
  return CHARACTER_ASSET_MANIFEST.find((item) => item.slot === slot && item.id === id);
}

export function getAssetLabelMap(
  slot: AssetManifestEntry['slot']
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const item of CHARACTER_ASSET_MANIFEST) {
    if (item.slot === slot) {
      map[item.id] = item.name;
    }
  }
  return map;
}
