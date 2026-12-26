import type { DiceBearStyleId } from './avatar';

export type AppPage =
  | 'character'
  | 'studio'
  | 'monograph'
  | 'architecture'
  | 'archive';

export interface AppRoute {
  page: AppPage;
  styleId?: DiceBearStyleId;
  seed?: string;
}
