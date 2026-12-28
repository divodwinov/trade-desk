import type React from 'react';
import { useLayoutEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAgentChatStore } from '../../stores/agentChatStore';
import { useUiLanguage } from '../../contexts/UiLanguageContext';
import { StatusDot } from '../common/StatusDot';
import { NAV_GROUPS } from './navItems';

const PILL_ITEMS = NAV_GROUPS.filter((group) => group.key !== 'system').flatMap((group) => group.items);

/**
 * Main navigation. One highlight travels between the links: the edge facing
 * the destination leaves first and the other catches up, so it stretches
 * across the gap and settles on the new link.
 */
export const PillNav: React.FC = () => {
  const { pathname } = useLocation();
  const { t, language } = useUiLanguage();
  const completionBadge = useAgentChatStore((state) => state.completionBadge);
  const listRef = useRef<HTMLDivElement | null>(null);
  const markerRef = useRef<HTMLSpanElement | null>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    const marker = markerRef.current;
    if (!list || !marker) return undefined;
    const place = () => {
      const active = list.querySelector<HTMLElement>('a[aria-current="page"]');
      if (!active) {
        marker.dataset.visible = 'false';
        return;
      }
      const left = active.offsetLeft;
      const right = list.clientWidth - left - active.offsetWidth;
      const previous = Number(marker.dataset.left ?? left);
      marker.dataset.direction = left >= previous ? 'right' : 'left';
      marker.dataset.left = String(left);
      marker.style.left = `${left}px`;
      marker.style.right = `${right}px`;
      marker.dataset.visible = 'true';
    };
    place();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(place); // also fires once the web font has loaded
    observer.observe(list);
    return () => observer.disconnect();
  }, [pathname, language]);

  return (
    <nav className="pill-nav" aria-label={t('layout.mainNav')}>
      <div ref={listRef} className="pill-nav-list">
        <span ref={markerRef} className="pill-nav-marker" aria-hidden="true" />
        {PILL_ITEMS.map(({ key, labelKey, to, exact, badge }) => (
          <NavLink key={key} to={to} end={exact} className="pill-nav-link">
            {t(labelKey)}
            {badge === 'completion' && completionBadge ? (
              <StatusDot
                tone="info"
                data-testid="chat-completion-badge"
                className="absolute right-1.5 top-1.5"
                aria-label={t('layout.newChatMessage')}
              />
            ) : null}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
