import type React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useUiLanguage } from '../../contexts/UiLanguageContext';
import { UiLanguageToggle } from '../i18n/UiLanguageToggle';
import { ThemeToggle } from '../theme/ThemeToggle';
import { LogoutButton } from './LogoutButton';
import { NAV_GROUPS } from './navItems';

const RAIL_ITEMS = NAV_GROUPS.find((group) => group.key === 'system')?.items ?? [];

/** Slim glass rail for the pages and switches used now and then. */
export const IconRail: React.FC = () => {
  const { authEnabled } = useAuth();
  const { t } = useUiLanguage();

  return (
    <aside className="icon-rail" aria-label={t('layout.desktopSidebar')}>
      {RAIL_ITEMS.map(({ key, labelKey, to, icon: Icon }) => (
        <NavLink key={key} to={to} className="icon-rail-button" aria-label={t(labelKey)} data-tip={t(labelKey)}>
          <Icon className="h-4 w-4" />
        </NavLink>
      ))}
      <span className="icon-rail-divider" aria-hidden="true" />
      <ThemeToggle variant="nav" collapsed triggerClassName="icon-rail-button" iconClassName="h-4 w-4" />
      <UiLanguageToggle variant="nav" collapsed triggerClassName="icon-rail-button" iconClassName="h-4 w-4" />
      {authEnabled ? <LogoutButton className="icon-rail-button" iconClassName="h-4 w-4" /> : null}
    </aside>
  );
};
