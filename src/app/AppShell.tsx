import { CommandPalette } from '../components/CommandPalette';
import { Footer } from '../components/Footer';
import { TopBar } from '../components/TopBar';
import { ArchitecturePage } from '../pages/ArchitecturePage';
import { ArchivePage } from '../pages/ArchivePage';
import { CharacterPage } from '../pages/CharacterPage';
import { ExplorePage } from '../pages/ExplorePage';
import { StudioPage } from '../pages/StudioPage';
import { StyleDetailPage } from '../pages/StyleDetailPage';
import { useAppRouter } from './RouterProvider';

export function AppShell() {
  const { route, isCommandPaletteOpen, closeCommandPalette } = useAppRouter();

  const renderPage = () => {
    switch (route.page) {
      case 'studio':
        return <StudioPage />;
      case 'character':
        return <CharacterPage />;
      case 'monograph':
        return (
          <StyleDetailPage
            styleId={route.styleId ?? 'coutureCroquis'}
            initialSeed={route.seed}
          />
        );
      case 'architecture':
        return <ArchitecturePage />;
      case 'archive':
        return <ArchivePage />;
      case 'explore':
      default:
        return <ExplorePage />;
    }
  };

  const hideFooter = route.page === 'studio';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#121210]">
      <TopBar />
      <main className="flex-1">{renderPage()}</main>
      {!hideFooter && <Footer />}
      <CommandPalette open={isCommandPaletteOpen} onClose={closeCommandPalette} />
    </div>
  );
}
