import type React from 'react';
import { useUiLanguage } from '../../contexts/UiLanguageContext';
import type { BoardQuote } from '../../hooks/useBoardQuotes';
import { formatQuoteChange } from '../../utils/quoteFormat';
import { CountUp } from './CountUp';

export type HomeView = 'board' | 'report';

type HomeHeroProps = {
  view: HomeView;
  onViewChange: (view: HomeView) => void;
  assets: Array<{ code: string; name: string }>;
  quotes: ReadonlyMap<string, BoardQuote>;
  averageScore: number | null;
};

type Mover = { name: string; change: number };

const MoverStat: React.FC<{ label: string; mover: Mover }> = ({ label, mover }) => (
  <div>
    <dt>{label}</dt>
    <dd>
      <span className="truncate">{mover.name}</span>
      <span className={mover.change < 0 ? 'text-price-down' : 'text-price-up'}>{formatQuoteChange(mover.change)}</span>
    </dd>
  </div>
);

export const HomeHero: React.FC<HomeHeroProps> = ({ view, onViewChange, assets, quotes, averageScore }) => {
  const { t } = useUiLanguage();
  const movers = assets
    .flatMap<Mover>(({ code, name }) => {
      const change = quotes.get(code)?.changePercent;
      return typeof change === 'number' ? [{ name, change }] : [];
    })
    .sort((a, b) => b.change - a.change);

  return (
    <div className="home-hero" data-view={view}>
      <h1>{t(view === 'board' ? 'board.title' : 'board.titleReport')}</h1>
      <dl className="home-hero-stats">
        {movers.length > 0 ? <MoverStat label={t('board.statBest')} mover={movers[0]} /> : null}
        {movers.length > 1 ? <MoverStat label={t('board.statWorst')} mover={movers[movers.length - 1]} /> : null}
        {averageScore === null ? null : (
          <div>
            <dt>{t('board.statScore')}</dt>
            <dd><CountUp value={averageScore} /></dd>
          </div>
        )}
      </dl>
      <div className="lucent-segment" role="group" aria-label={t('board.view')}>
        {(['board', 'report'] as const).map((option) => (
          <button key={option} type="button" aria-pressed={view === option} onClick={() => onViewChange(option)}>
            {t(option === 'board' ? 'board.viewBoard' : 'board.viewReport')}
          </button>
        ))}
      </div>
    </div>
  );
};
