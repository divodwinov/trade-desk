import rows from '../data/localAssets.json';
import type { Market, StockIndexItem } from '../types/stockIndex';
import { normalizeQuery } from './normalizeQuery';

// Crypto and Indonesian names. The main index is refreshed from upstream, which
// carries neither, so these ship with the app and are appended after loading.
export const LOCAL_ASSETS: StockIndexItem[] = rows.map((row) => ({
  canonicalCode: row[0] as string,
  displayCode: row[1] as string,
  nameZh: row[2] as string,
  aliases: row[5] as string[],
  market: row[6] as Market,
  assetType: 'stock',
  active: true,
  popularity: row[9] as number,
}));

const byAlias = new Map(
  LOCAL_ASSETS.flatMap((item) => (item.aliases ?? []).map((alias) => [normalizeQuery(alias), item] as const)),
);

/**
 * The crypto or Indonesian asset someone means when they type a bare ticker
 * ("BTC", "BBCA"). A few of these are also small US listings; those stay
 * reachable by picking them from the suggestions.
 */
export function resolveLocalAsset(query: string): StockIndexItem | null {
  return byAlias.get(normalizeQuery(query)) ?? null;
}

export function isLocalMarket(market: Market): boolean {
  return market === 'CRYPTO' || market === 'ID';
}
