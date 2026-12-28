import { useEffect, useState } from 'react';
import { stocksApi } from '../api/stocks';

export type BoardQuote = {
  price: number;
  /** Change of the last session against the one before, in percent. */
  changePercent: number | null;
  /** Daily closes, oldest first. */
  closes: number[];
};

const DAYS = 30;
const PARALLEL = 2;
const FRESH_MS = 5 * 60_000;

const STORE_KEY = 'dsa.boardQuotes';

type Entry = { quote: BoardQuote; at: number };

/** Kept for the tab, so a reload within a few minutes shows prices at once. */
function restore(): Map<string, Entry> {
  try {
    const entries = JSON.parse(sessionStorage.getItem(STORE_KEY) ?? '[]') as Array<[string, Entry]>;
    return new Map(entries.filter(([, entry]) => Date.now() - entry.at < FRESH_MS));
  } catch {
    return new Map();
  }
}

function remember(code: string, quote: BoardQuote): void {
  cache.set(code, { quote, at: Date.now() });
  try {
    sessionStorage.setItem(STORE_KEY, JSON.stringify([...cache]));
  } catch {
    // Storage full or blocked: the in-memory copy still serves this page.
  }
}

const cache = restore();

const snapshot = () => new Map([...cache].map(([code, { quote }]) => [code, quote]));

async function loadQuote(code: string): Promise<BoardQuote | null> {
  try {
    const { data } = await stocksApi.getHistory(code, DAYS);
    const closes = data.map((bar) => bar.close).filter((close) => Number.isFinite(close));
    if (closes.length === 0) return null;
    return {
      price: closes[closes.length - 1],
      changePercent: closes.length > 1 ? (closes[closes.length - 1] / closes[closes.length - 2] - 1) * 100 : null,
      closes,
    };
  } catch {
    return null; // the card simply stays without a price
  }
}

/** Last price and a month of closes per code, filled in as they arrive. */
export function useBoardQuotes(codes: string[]): ReadonlyMap<string, BoardQuote> {
  const key = [...new Set(codes)].sort().join(',');
  const [quotes, setQuotes] = useState<ReadonlyMap<string, BoardQuote>>(snapshot);

  useEffect(() => {
    let cancelled = false;
    const now = Date.now();
    const waiting = key.split(',').filter((code) => code && now - (cache.get(code)?.at ?? 0) > FRESH_MS);
    const work = async () => {
      for (let code = waiting.shift(); code && !cancelled; code = waiting.shift()) {
        const quote = await loadQuote(code);
        if (!quote) continue;
        remember(code, quote);
        if (!cancelled) setQuotes(snapshot());
      }
    };
    for (let i = 0; i < PARALLEL; i += 1) void work();
    return () => {
      cancelled = true;
    };
  }, [key]);

  return quotes;
}
