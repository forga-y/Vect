import { Menu, Search, X } from 'lucide-react';
import { useState } from 'react';
import { useAppRouter } from '../app/RouterProvider';
import type { AppPage } from '../types/navigation';

const NAV_ITEMS: { page: AppPage; label: string }[] = [
  { page: 'explore', label: '探索' },
  { page: 'studio', label: '编辑器' },
  { page: 'architecture', label: '架构' },
  { page: 'archive', label: '收藏' },
];

export function TopBar() {
  const {
    route,
    activeStudioState,
    navigate,
    openCommandPalette,
  } = useAppRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (page: AppPage) => {
    setMobileOpen(false);
    if (page === 'studio') {
      navigate({ page: 'studio', styleId: activeStudioState.styleId });
      return;
    }
    navigate({ page });
  };

  return (
    <header className="sticky top-0 z-30 bg-[#F8F7F4]/95 backdrop-blur-sm border-b border-[#E4E2DC]">
      <div className="max-w-[1360px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('explore')}
          className="font-editorial text-xl font-semibold tracking-tight text-[#121210] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
        >
          VectorKit
        </button>

        {/* Zone 2: 4 Unified Single-Line Navigation Links */}
        <nav
          aria-label="主导航"
          className="hidden md:flex items-center gap-8 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              route.page === item.page ||
              (item.page === 'explore' && route.page === 'monograph') ||
              (item.page === 'studio' && route.page === 'character');
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNavClick(item.page)}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] ${
                  isActive
                    ? 'text-[#121210]'
                    : 'text-[#57544F] hover:text-[#121210]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#1D4ED8]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action (Command Palette Trigger) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={openCommandPalette}
            className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#121210] bg-[#FFFFFF] border border-[#E4E2DC] hover:border-[#121210] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <Search className="w-3.5 h-3.5 text-[#57544F]" aria-hidden="true" />
            <span>搜索风格</span>
            <span className="font-mono text-[11px] text-[#8A857C]">⌘K</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? '关闭菜单' : '打开菜单'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#121210] hover:bg-[#F1EFE9] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E4E2DC] bg-[#F8F7F4] px-6 py-4 space-y-2">
          {NAV_ITEMS.map((item) => {
            const isActive = route.page === item.page;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNavClick(item.page)}
                className={`block w-full text-left py-2.5 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#FFFFFF] text-[#1D4ED8] border border-[#E4E2DC]'
                    : 'text-[#57544F] hover:text-[#121210]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              openCommandPalette();
            }}
            className="w-full mt-2 px-4 py-2.5 text-sm font-medium text-white bg-[#121210] rounded-lg cursor-pointer"
          >
            搜索风格 ⌘K
          </button>
        </div>
      )}
    </header>
  );
}
