import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { POETIC_SEEDS } from '../data/stylesCatalog';
import { resolveCharacterConfigFromStyleId } from '../features/character/characterLabels';
import {
  getCharacterEnginePlugins,
  getStylePlugin,
  getUniversalStudioPlugins,
  hasStylePlugin,
  isCharacterEngineStyleId,
} from '../lib/styleEngine';
import type { AvatarRenderState, CharacterStyleId, SvgStyleId } from '../types/avatar';
import type { AppPage, AppRoute } from '../types/navigation';

interface RouterContextValue {
  route: AppRoute;
  activeStudioState: AvatarRenderState;
  setActiveStudioState: React.Dispatch<React.SetStateAction<AvatarRenderState>>;
  activeCharacterState: AvatarRenderState;
  setActiveCharacterState: React.Dispatch<React.SetStateAction<AvatarRenderState>>;
  characterLockedTraits: string[];
  toggleCharacterLock: (traitKey: string) => void;
  setCharacterLock: (traitKey: string, locked: boolean) => void;
  clearCharacterLocks: () => void;
  isCommandPaletteOpen: boolean;
  openCommandPalette: () => void;
  closeCommandPalette: () => void;
  navigate: (next: AppRoute) => void;
  openStyleMonograph: (styleId: SvgStyleId, seed?: string) => void;
  openInStudio: (styleId: SvgStyleId, seed?: string, presetState?: AvatarRenderState) => void;
  openInCharacterStudio: (
    styleId?: SvgStyleId,
    seed?: string,
    presetState?: AvatarRenderState
  ) => void;
  inspireCharacter: () => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export function createInitialStudioState(
  styleId: SvgStyleId = 'coutureCroquis',
  seed?: string
): AvatarRenderState {
  const studioPool = getUniversalStudioPlugins().all;
  const matched = getStylePlugin(styleId);
  const entry =
    matched && matched.source !== 'character-kit'
      ? matched
      : getStylePlugin('coutureCroquis') ?? studioPool[0];
  return {
    styleId: entry.id,
    core: {
      seed: seed || entry.recommendedSeeds[0] || 'Runway-2026',
      flip: false,
      rotate: 0,
      scale: 100,
      radius: 0,
      translateX: 0,
      translateY: 0,
      backgroundColor: [entry.featuredBackground],
      backgroundType: ['solid'],
      backgroundRotation: 0,
    },
    traits: {},
  };
}

export function createInitialCharacterState(
  styleId: SvgStyleId = 'characterModern',
  seed?: string
): AvatarRenderState {
  const safeId: CharacterStyleId = isCharacterEngineStyleId(styleId)
    ? styleId
    : 'characterModern';
  const resolvedConfig = resolveCharacterConfigFromStyleId(safeId);
  const entry =
    getStylePlugin(resolvedConfig.canonicalStyleId) ?? getCharacterEnginePlugins(false)[0];
  return {
    styleId: entry.id,
    core: {
      seed: seed || entry.recommendedSeeds[0] || 'Studio-Muse',
      flip: false,
      rotate: 0,
      scale: 100,
      radius: 16,
      translateX: 0,
      translateY: 0,
      backgroundColor: [entry.featuredBackground],
      backgroundType: ['solid'],
      backgroundRotation: 0,
    },
    traits: {
      framing: [resolvedConfig.defaultFraming],
      renderMode: [resolvedConfig.defaultMode],
    },
  };
}

function parseHashRoute(): AppRoute {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw || raw === '/' || raw === '/explore') return { page: 'explore' };

  const [pathPart, queryPart] = raw.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const params = new URLSearchParams(queryPart ?? '');
  const seed = params.get('seed') ?? undefined;

  const first = segments[0] as AppPage | undefined;
  const second = segments[1] as SvgStyleId | undefined;
  const validStyle = second && hasStylePlugin(second) ? second : undefined;

  if (first === 'explore') return { page: 'explore' };
  if (first === 'character') {
    const charStyle =
      validStyle && isCharacterEngineStyleId(validStyle) ? validStyle : 'characterModern';
    return { page: 'character', styleId: charStyle, seed };
  }
  if (first === 'studio') {
    if (validStyle && isCharacterEngineStyleId(validStyle)) {
      return { page: 'character', styleId: validStyle, seed };
    }
    return { page: 'studio', styleId: validStyle ?? 'coutureCroquis', seed };
  }
  if (first === 'monograph' && validStyle) {
    return { page: 'monograph', styleId: validStyle, seed };
  }
  if (first === 'architecture') return { page: 'architecture' };
  if (first === 'archive') return { page: 'archive' };
  return { page: 'explore' };
}

function serializeHashRoute(route: AppRoute): string {
  const query = route.seed ? `?seed=${encodeURIComponent(route.seed)}` : '';
  switch (route.page) {
    case 'explore':
      return '#/explore';
    case 'character':
      return `#/character/${route.styleId ?? 'characterModern'}${query}`;
    case 'studio':
      return `#/studio/${route.styleId ?? 'coutureCroquis'}${query}`;
    case 'monograph':
      return `#/monograph/${route.styleId ?? 'coutureCroquis'}${query}`;
    case 'architecture':
      return '#/architecture';
    case 'archive':
      return '#/archive';
    default:
      return '#/explore';
  }
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute());
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [activeStudioState, setActiveStudioState] = useState<AvatarRenderState>(() =>
    createInitialStudioState(
      route.styleId && !isCharacterEngineStyleId(route.styleId) ? route.styleId : 'coutureCroquis',
      route.page === 'studio' ? route.seed : undefined
    )
  );
  const [activeCharacterState, setActiveCharacterState] = useState<AvatarRenderState>(() =>
    createInitialCharacterState(
      route.styleId && isCharacterEngineStyleId(route.styleId) ? route.styleId : 'characterModern',
      route.page === 'character' ? route.seed : undefined
    )
  );
  const [characterLockedTraits, setCharacterLockedTraits] = useState<string[]>([]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute();
      setRoute(next);
      if (next.page === 'studio' && next.styleId && !isCharacterEngineStyleId(next.styleId)) {
        setActiveStudioState((prev) =>
          prev.styleId === next.styleId && !next.seed
            ? prev
            : createInitialStudioState(next.styleId!, next.seed)
        );
      }
      if (next.page === 'character' && next.styleId && isCharacterEngineStyleId(next.styleId)) {
        setActiveCharacterState((prev) =>
          prev.styleId === next.styleId && !next.seed
            ? prev
            : createInitialCharacterState(next.styleId!, next.seed)
        );
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    window.location.hash = serializeHashRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openCommandPalette = useCallback(() => setIsCommandPaletteOpen(true), []);
  const closeCommandPalette = useCallback(() => setIsCommandPaletteOpen(false), []);

  const toggleCharacterLock = useCallback((traitKey: string) => {
    setCharacterLockedTraits((prev) =>
      prev.includes(traitKey) ? prev.filter((k) => k !== traitKey) : [...prev, traitKey]
    );
  }, []);

  const setCharacterLock = useCallback((traitKey: string, locked: boolean) => {
    setCharacterLockedTraits((prev) => {
      const has = prev.includes(traitKey);
      if (locked && !has) return [...prev, traitKey];
      if (!locked && has) return prev.filter((k) => k !== traitKey);
      return prev;
    });
  }, []);

  const clearCharacterLocks = useCallback(() => {
    setCharacterLockedTraits([]);
  }, []);

  const openStyleMonograph = useCallback(
    (styleId: SvgStyleId, seed?: string) => {
      navigate({ page: 'monograph', styleId, seed });
    },
    [navigate]
  );

  const openInCharacterStudio = useCallback(
    (
      styleId: SvgStyleId = 'characterModern',
      seed?: string,
      presetState?: AvatarRenderState
    ) => {
      const resolved = resolveCharacterConfigFromStyleId(
        isCharacterEngineStyleId(styleId) ? styleId : 'characterModern'
      );
      setCharacterLockedTraits([]);
      if (presetState) {
        setActiveCharacterState(structuredClone(presetState));
      } else {
        setActiveCharacterState(createInitialCharacterState(styleId, seed));
      }
      navigate({ page: 'character', styleId: resolved.canonicalStyleId, seed });
    },
    [navigate]
  );

  const inspireCharacter = useCallback(() => {
    const canonicalCharacters = getCharacterEnginePlugins(false);
    const randomStyle =
      canonicalCharacters[Math.floor(Math.random() * canonicalCharacters.length)] ??
      getStylePlugin('characterModern')!;
    const baseSeed =
      randomStyle.recommendedSeeds[
        Math.floor(Math.random() * randomStyle.recommendedSeeds.length)
      ] ??
      POETIC_SEEDS[Math.floor(Math.random() * POETIC_SEEDS.length)] ??
      'Studio';
    const nextSeed = `${baseSeed}-${Math.floor(Math.random() * 900 + 100)}`;
    const bgChoices = ['f8f7f4', 'dbeafe', 'f5f1e8', 'e8ece6', 'e0e7ff'];
    const bg = bgChoices[Math.floor(Math.random() * bgChoices.length)] ?? randomStyle.featuredBackground;
    const framingChoice = Math.random() > 0.5 ? 'figure' : 'portrait';

    setCharacterLockedTraits([]);
    setActiveCharacterState({
      styleId: randomStyle.id,
      core: {
        seed: nextSeed,
        flip: false,
        rotate: 0,
        scale: 100,
        radius: 16,
        translateX: 0,
        translateY: 0,
        backgroundColor: [bg],
        backgroundType: ['solid'],
        backgroundRotation: 0,
      },
      traits: {
        framing: [framingChoice],
        renderMode: ['characterColor'],
      },
    });
    navigate({ page: 'character', styleId: randomStyle.id, seed: nextSeed });
  }, [navigate]);

  const openInStudio = useCallback(
    (styleId: SvgStyleId, seed?: string, presetState?: AvatarRenderState) => {
      if (isCharacterEngineStyleId(styleId)) {
        openInCharacterStudio(styleId, seed, presetState);
        return;
      }
      if (presetState) {
        setActiveStudioState(structuredClone(presetState));
      } else {
        setActiveStudioState(createInitialStudioState(styleId, seed));
      }
      navigate({ page: 'studio', styleId, seed });
    },
    [navigate, openInCharacterStudio]
  );

  return (
    <RouterContext.Provider
      value={{
        route,
        activeStudioState,
        setActiveStudioState,
        activeCharacterState,
        setActiveCharacterState,
        characterLockedTraits,
        toggleCharacterLock,
        setCharacterLock,
        clearCharacterLocks,
        isCommandPaletteOpen,
        openCommandPalette,
        closeCommandPalette,
        navigate,
        openStyleMonograph,
        openInStudio,
        openInCharacterStudio,
        inspireCharacter,
      }}
    >
      {children}
    </RouterContext.Provider>
  );
}

export function useAppRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useAppRouter must be used inside RouterProvider');
  }
  return ctx;
}
