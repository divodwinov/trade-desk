import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ComponentProps } from 'react';
import { UiLanguageProvider } from '../../../contexts/UiLanguageContext';
import type { StockBarItem, TaskInfo } from '../../../types/analysis';
import { SignalBoard } from '../SignalBoard';

const bar = (id: number, stockCode: string, action: StockBarItem['action']): StockBarItem => ({
  id, stockCode, stockName: `${stockCode} name`, action, sentimentScore: 60, lastAnalysisTime: '2026-12-23T08:00:00Z',
} as StockBarItem);

function renderBoard(overrides: Partial<ComponentProps<typeof SignalBoard>> = {}) {
  const props: ComponentProps<typeof SignalBoard> = {
    items: [bar(1, 'AAPL', 'watch'), bar(2, 'BTC-USD', 'buy'), bar(3, 'BBCA.JK', 'sell')],
    quotes: new Map([['BTC-USD', { price: 47118.57, changePercent: -1.8, closes: [50000, 47983.5, 47118.57] }]]),
    queuedCodes: ['ETH-USD'],
    activeTasks: [],
    marketReview: null,
    isRunningMarketReview: false,
    isAnalyzingQueue: false,
    onOpen: vi.fn(),
    onAnalyze: vi.fn(),
    onAnalyzeQueue: vi.fn(),
    onRunMarketReview: vi.fn(),
    ...overrides,
  };
  const view = render(<UiLanguageProvider><SignalBoard {...props} /></UiLanguageProvider>);
  const column = (tone: string) => within(view.container.querySelector<HTMLElement>(`[data-tone="${tone}"].signal-column`)!);
  return { ...view, props, column };
}

describe('SignalBoard', () => {
  it('files each asset under its verdict', () => {
    const { column } = renderBoard();
    expect(column('watch').getByText('AAPL name')).toBeInTheDocument();
    expect(column('buy').getByText('BTC-USD name')).toBeInTheDocument();
    expect(column('sell').getByText('BBCA.JK name')).toBeInTheDocument();
    expect(column('queue').getByText('ETH-USD')).toBeInTheDocument();
  });

  it('filters by market', () => {
    renderBoard();
    fireEvent.click(screen.getByRole('button', { name: 'Crypto' }));
    expect(screen.getByText('BTC-USD name')).toBeInTheDocument();
    expect(screen.getByText('ETH-USD')).toBeInTheDocument();
    expect(screen.queryByText('AAPL name')).not.toBeInTheDocument();
  });

  it('opens a report from its card and analyses a queued one', () => {
    const { column, props } = renderBoard();
    fireEvent.click(column('buy').getAllByRole('button')[0]);
    expect(props.onOpen).toHaveBeenCalledWith(2);
    fireEvent.click(column('queue').getAllByRole('button')[0]);
    expect(props.onAnalyze).toHaveBeenCalledWith('ETH-USD', 'ETH-USD');
  });

  it('shows a running analysis on its card and blocks a second run', () => {
    const task = { taskId: 't1', stockCode: 'SOL-USD', status: 'processing', progress: 40, reportType: 'detailed' } as TaskInfo;
    const { column } = renderBoard({ activeTasks: [task], queuedCodes: [] });
    expect(column('queue').getByText('SOL-USD')).toBeInTheDocument();
    column('queue').getAllByRole('button').forEach((button) => expect(button).toBeDisabled());
  });

  it('shows the last price, its change and the month behind it', () => {
    const { column, container } = renderBoard();
    expect(column('buy').getByText('$47,118.57')).toBeInTheDocument();
    expect(column('buy').getByText('−1.80%')).toBeInTheDocument();
    expect(container.querySelectorAll('.sparkline')).toHaveLength(1);
  });

  it('folds verdicts that hold no assets', () => {
    const { container } = renderBoard({ items: [bar(1, 'AAPL', 'watch')], queuedCodes: [] });
    const folded = [...container.querySelectorAll('.signal-column[data-folded="true"]')].map((el) => el.getAttribute('data-tone'));
    expect(folded).toEqual(['buy', 'sell', 'queue']);
  });
});
