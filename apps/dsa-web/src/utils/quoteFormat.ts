import { getMarketTag, type MarketTag } from './marketTag';

const CURRENCY_SIGN: Record<MarketTag, string> = {
  us: '$', crypto: '$', id: 'Rp', cn: '¥', hk: 'HK$', jp: '¥', kr: '₩', tw: 'NT$', au: 'A$',
};

const WHOLE_UNIT_MARKETS = new Set<MarketTag>(['id', 'jp', 'kr']);

export function formatQuotePrice(code: string, price: number): string {
  const market = getMarketTag(code);
  const digits = WHOLE_UNIT_MARKETS.has(market) ? 0 : price >= 1 ? 2 : 5;
  // Rupiah always reads "Rp6.000": with a comma it looks like six rupiah.
  return CURRENCY_SIGN[market] + price.toLocaleString(market === 'id' ? 'id-ID' : 'en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function formatQuoteChange(changePercent: number): string {
  const rounded = Math.abs(changePercent).toFixed(2);
  if (rounded === '0.00') return '0.00%';
  return `${changePercent > 0 ? '+' : '−'}${rounded}%`;
}
