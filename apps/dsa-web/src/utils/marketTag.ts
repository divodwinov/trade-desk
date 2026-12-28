export type MarketTag = 'us' | 'crypto' | 'id' | 'cn' | 'hk' | 'jp' | 'kr' | 'tw' | 'au';

export const MARKET_TAG_LABELS: Record<MarketTag, string> = {
  us: 'US',
  crypto: 'Crypto',
  id: 'IDX',
  cn: 'CN',
  hk: 'HK',
  jp: 'JP',
  kr: 'KR',
  tw: 'TW',
  au: 'AU',
};

const SUFFIX_RULES: Array<[RegExp, MarketTag]> = [
  [/-USDT?$/, 'crypto'],
  [/\.JK$/, 'id'],
  [/\.T$/, 'jp'],
  [/\.(KS|KQ)$/, 'kr'],
  [/\.TWO?$/, 'tw'],
  [/\.AX$/, 'au'],
  [/\.HK$|^HK\d+$/, 'hk'],
  [/^\d+(\.\w+)?$|^(SH|SZ|BJ|CSI)\.?\d+$/, 'cn'],
];

/** Which market a stock code trades on, read off its shape. */
export function getMarketTag(code: string): MarketTag {
  const normalized = code.trim().toUpperCase();
  return SUFFIX_RULES.find(([pattern]) => pattern.test(normalized))?.[1] ?? 'us';
}
