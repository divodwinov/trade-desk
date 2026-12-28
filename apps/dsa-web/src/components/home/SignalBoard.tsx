import type React from 'react';
import { useMemo, useState } from 'react';
import { ArrowUpRight, Globe2, Loader2, Play, RefreshCw } from 'lucide-react';
import { useUiLanguage } from '../../contexts/UiLanguageContext';
import type { UiTextKey } from '../../i18n/uiText';
import type { DecisionAction, StockBarItem, TaskInfo } from '../../types/analysis';
import { buildDecisionActionLabelMap, getDecisionActionLabel, getLegacyDecisionAction } from '../../utils/decisionAction';
import type { BoardQuote } from '../../hooks/useBoardQuotes';
import { formatQuoteChange, formatQuotePrice } from '../../utils/quoteFormat';
import { getMarketTag, MARKET_TAG_LABELS, type MarketTag } from '../../utils/marketTag';
import { Sparkline } from './Sparkline';
import { uiLocale } from '../../i18n/indonesian';

type ColumnKey = 'watch' | 'buy' | 'sell' | 'queue';

const COLUMNS: Array<{ key: ColumnKey; labelKey: UiTextKey; emptyKey: UiTextKey }> = [
  { key: 'watch', labelKey: 'board.colWatch', emptyKey: 'board.empty' },
  { key: 'buy', labelKey: 'board.colBuy', emptyKey: 'board.empty' },
  { key: 'sell', labelKey: 'board.colSell', emptyKey: 'board.empty' },
  { key: 'queue', labelKey: 'board.colQueue', emptyKey: 'board.emptyQueue' },
];

const ACTION_COLUMN: Record<DecisionAction, ColumnKey> = {
  buy: 'buy',
  add: 'buy',
  hold: 'buy',
  sell: 'sell',
  reduce: 'sell',
  avoid: 'sell',
  watch: 'watch',
  alert: 'watch',
};

type BoardCard = {
  key: string;
  code: string;
  name: string;
  column: ColumnKey;
  recordId?: number;
  score?: number;
  verdict?: string;
  analyzedAt?: string;
  task?: TaskInfo;
};

type SignalBoardProps = {
  items: StockBarItem[];
  quotes: ReadonlyMap<string, BoardQuote>;
  /** Watchlist codes that have no report yet. */
  queuedCodes: string[];
  activeTasks: TaskInfo[];
  marketReview: { id: number; createdAt?: string } | null;
  isRunningMarketReview: boolean;
  isAnalyzingQueue: boolean;
  onOpen: (recordId: number) => void;
  onAnalyze: (code: string, name?: string) => void;
  onAnalyzeQueue: () => void;
  onRunMarketReview: () => void;
};

function formatStamp(value: string | undefined, locale: string): string {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  const day = date.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
  return `${day}, ${date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false })}`;
}

const SignalCard: React.FC<{
  card: BoardCard;
  quote?: BoardQuote;
  index: number;
  onOpen: (recordId: number) => void;
  onAnalyze: (code: string, name?: string) => void;
}> = ({ card, quote, index, onOpen, onAnalyze }) => {
  const { t, language } = useUiLanguage();
  const { recordId, score, task } = card;
  const canOpen = recordId !== undefined;
  const analyze = () => onAnalyze(card.code, card.name);
  const progress = Math.max(6, Math.min(100, task?.progress ?? 0));

  return (
    <article className="signal-card" data-running={task ? 'true' : undefined} style={{ '--i': index } as React.CSSProperties}>
      <button
        type="button"
        className="signal-card-hit"
        disabled={Boolean(task) && !canOpen}
        aria-label={t(canOpen ? 'board.open' : 'board.analyze', { name: card.name })}
        onClick={() => (canOpen ? onOpen(recordId) : analyze())}
      />
      <div className="flex items-center justify-between gap-2">
        <span className="signal-card-meta">
          {card.name === card.code ? MARKET_TAG_LABELS[getMarketTag(card.code)] : card.code}
        </span>
        <button
          type="button"
          className="signal-card-action"
          disabled={Boolean(task)}
          aria-label={t(canOpen ? 'board.reanalyze' : 'board.analyze', { name: card.name })}
          onClick={analyze}
        >
          {task ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : canOpen ? <RefreshCw className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        </button>
      </div>
      <h3 className="signal-card-name">{card.name}</h3>
      {quote ? (
        <>
          <p className="signal-card-price">
            {formatQuotePrice(card.code, quote.price)}
            {quote.changePercent === null ? null : <span>{formatQuoteChange(quote.changePercent)}</span>}
          </p>
          <Sparkline closes={quote.closes} />
        </>
      ) : null}
      {task ? (
        <div className="signal-card-foot" data-stacked="true">
          <p>{t('board.running')}</p>
          <div className="signal-card-progress"><span style={{ width: `${progress}%` }} /></div>
        </div>
      ) : (
        <div className="signal-card-foot">
          <p>{[card.verdict, score === undefined ? null : t('board.score', { score })].filter(Boolean).join(', ') || t('board.notAnalyzed')}</p>
          <time dateTime={card.analyzedAt}>{formatStamp(card.analyzedAt, uiLocale(language))}</time>
        </div>
      )}
    </article>
  );
};

export const SignalBoard: React.FC<SignalBoardProps> = ({
  items,
  quotes,
  queuedCodes,
  activeTasks,
  marketReview,
  isRunningMarketReview,
  isAnalyzingQueue,
  onOpen,
  onAnalyze,
  onAnalyzeQueue,
  onRunMarketReview,
}) => {
  const { t, language } = useUiLanguage();
  const [market, setMarket] = useState<MarketTag | 'all'>('all');

  const cards = useMemo<BoardCard[]>(() => {
    const labels = buildDecisionActionLabelMap(t);
    const taskByCode = new Map(
      activeTasks
        .filter((task) => task.status === 'pending' || task.status === 'processing')
        .map((task) => [task.stockCode.toUpperCase(), task]),
    );
    const analyzed = items
      .filter((item) => item.stockCode !== 'MARKET' && item.reportType !== 'market_review')
      .map<BoardCard>((item) => {
        const action = item.action ?? getLegacyDecisionAction(item.operationAdvice);
        const task = taskByCode.get(item.stockCode.toUpperCase());
        taskByCode.delete(item.stockCode.toUpperCase());
        return {
          key: item.stockCode,
          code: item.stockCode,
          name: item.stockName || item.stockCode,
          column: action ? ACTION_COLUMN[action] : 'watch',
          recordId: item.id,
          score: item.sentimentScore ?? undefined,
          verdict: getDecisionActionLabel(item.action, item.actionLabel, item.operationAdvice, null, labels) ?? undefined,
          analyzedAt: item.lastAnalysisTime,
          task,
        };
      });
    const queued = queuedCodes.map<BoardCard>((code) => {
      const task = taskByCode.get(code.toUpperCase());
      taskByCode.delete(code.toUpperCase());
      return { key: `queue-${code}`, code, name: task?.stockName || code, column: 'queue', task };
    });
    const running = [...taskByCode.values()]
      .filter((task) => task.stockCode && task.stockCode.toUpperCase() !== 'MARKET' && task.reportType !== 'market_review')
      .map<BoardCard>((task) => ({
        key: `task-${task.taskId}`,
        code: task.stockCode,
        name: task.stockName || task.stockCode,
        column: 'queue',
        task,
      }));
    return [...running, ...queued, ...analyzed];
  }, [activeTasks, items, queuedCodes, t]);

  const markets = useMemo(() => [...new Set(cards.map((card) => getMarketTag(card.code)))], [cards]);
  const activeMarket = market !== 'all' && markets.includes(market) ? market : 'all';
  const visible = activeMarket === 'all' ? cards : cards.filter((card) => getMarketTag(card.code) === activeMarket);
  // An empty verdict folds down to a spine so the ones in use get the room.
  const folded = (key: ColumnKey) => visible.length > 0 && !visible.some((card) => card.column === key);
  const tracks = COLUMNS.map(({ key }) => (folded(key) ? '3.25rem' : 'minmax(0, 1fr)')).join(' ');
  const reviewStamp = formatStamp(marketReview?.createdAt, uiLocale(language));

  return (
    <div className="signal-board-wrap" data-testid="signal-board">
      {markets.length > 1 ? (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t('board.marketFilter')}>
          {(['all', ...markets] as const).map((tag) => (
            <button
              key={tag}
              type="button"
              className="lucent-chip"
              aria-pressed={activeMarket === tag}
              onClick={() => setMarket(tag)}
            >
              {tag === 'all' ? t('board.marketAll') : MARKET_TAG_LABELS[tag]}
            </button>
          ))}
        </div>
      ) : null}
      <div className="signal-board" style={{ '--columns': tracks } as React.CSSProperties}>
        {COLUMNS.map(({ key, labelKey, emptyKey }, columnIndex) => {
          const columnCards = visible.filter((card) => card.column === key);
          return (
            <section key={key} className="signal-column" data-tone={key} data-folded={folded(key) ? 'true' : undefined} style={{ '--c': columnIndex } as React.CSSProperties}>
              <header>
                <h2>{t(labelKey)}</h2>
                <span className="signal-column-count">{columnCards.length}</span>
              </header>
              <div className="signal-column-cards">
                {columnCards.map((card, index) => (
                  <SignalCard key={card.key} card={card} quote={quotes.get(card.code)} index={index} onOpen={onOpen} onAnalyze={onAnalyze} />
                ))}
                {columnCards.length === 0 && !folded(key) ? <p className="signal-column-empty">{t(emptyKey)}</p> : null}
              </div>
            </section>
          );
        })}
        <div className="signal-side">
          <button type="button" onClick={onAnalyzeQueue} disabled={queuedCodes.length === 0 || isAnalyzingQueue}>
            <span className="signal-side-icon" data-tone="go">
              {isAnalyzingQueue ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            </span>
            <strong>{t('board.analyzeQueue')}</strong>
            <small>{t('board.analyzeQueueHint', { count: queuedCodes.length })}</small>
          </button>
          <button
            type="button"
            disabled={isRunningMarketReview}
            onClick={() => (marketReview ? onOpen(marketReview.id) : onRunMarketReview())}
          >
            <span className="signal-side-icon">
              {isRunningMarketReview ? <Loader2 className="h-4 w-4 animate-spin" /> : marketReview ? <ArrowUpRight className="h-4 w-4" /> : <Globe2 className="h-4 w-4" />}
            </span>
            <strong>{t('home.marketReview')}</strong>
            <small>{reviewStamp || t('board.marketReviewRun')}</small>
          </button>
        </div>
      </div>
    </div>
  );
};
