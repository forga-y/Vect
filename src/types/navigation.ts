import type { SvgStyleId } from './avatar';

export type AppPage =
  | 'explore'
  | 'studio'
  | 'character'
  | 'monograph'
  | 'architecture'
  | 'archive';

export interface AppRoute {
  page: AppPage;
  styleId?: SvgStyleId;
  seed?: string;
}
