import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Menu, Search } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Drawer } from '../common/Drawer';
import { SidebarNav } from './SidebarNav';
import { CommandPalette } from './CommandPalette';
import { DesktopUpdateIndicator } from './DesktopUpdateIndicator';
import { IconRail } from './IconRail';
import { PillNav } from './PillNav';
import { SilkBackground } from './SilkBackground';
import { ThemeToggle } from '../theme/ThemeToggle';
import { UiLanguageToggle } from '../i18n/UiLanguageToggle';
import { useUiLanguage } from '../../contexts/UiLanguageContext';

type ShellProps = {
  children?: React.ReactNode;
};

export const Shell: React.FC<ShellProps> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { t } = useUiLanguage();
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement | null>(null);

  // Pages lift into place. Played on the element rather than keyed, so moving
  // between routes never remounts the page. No blur here: filtering a full page
  // of glass panels drops frames on integrated graphics.
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    mainRef.current?.animate?.(
      [
        { opacity: 0, transform: 'translateY(16px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) {
      return undefined;
    }

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileOpen]);

  return (
    <div>
      <div
        className="lucent-shell"
        aria-hidden={paletteOpen ? true : undefined}
        inert={paletteOpen || undefined}
      >
      <SilkBackground />
      <header className="lucent-topbar">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="icon-circle lucent-menu"
          aria-label={t('layout.openNav')}
        >
          <Menu className="h-4 w-4" />
        </button>
        <Link to="/" className="lucent-brand" aria-hidden="true" tabIndex={-1}>
          <span className="lucent-brand-mark">
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor">
              <path d="M4 1.5h1v3h1.5v7H5v3H4v-3H2.5v-7H4zM11 1.5h1v2h1.5v5H12v6h-1v-6H9.5v-5H11z" />
            </svg>
          </span>
          <span className="lucent-brand-name">Trade Desk</span>
        </Link>
        <div className="hidden min-w-0 flex-1 justify-center lg:flex">
          <PillNav />
        </div>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label={t('palette.open')}
            title="Ctrl K"
            className="icon-circle"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>
          <DesktopUpdateIndicator />
          <div className="flex items-center gap-2 lg:hidden">
            <UiLanguageToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="lucent-body">
        <IconRail />
        <main ref={mainRef} className="lucent-main touch-pan-y">
          {children ?? <Outlet />}
        </main>
      </div>

      <Drawer
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        title={t('layout.navMenu')}
        width="max-w-xs"
        zIndex={90}
        side="left"
      >
        <SidebarNav onNavigate={() => setMobileOpen(false)} />
      </Drawer>

      </div>

      <CommandPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onToggle={() => setPaletteOpen((prev) => !prev)}
      />
    </div>
  );
};
