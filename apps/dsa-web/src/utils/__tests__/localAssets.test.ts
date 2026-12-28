import { describe, expect, it } from 'vitest';
import type { StockIndexItem } from '../../types/stockIndex';
import { extractStockCodesFromMessage } from '../chatStockCode';
import { LOCAL_ASSETS, resolveLocalAsset } from '../localAssets';
import { getMarketTag } from '../marketTag';
import { searchStocks } from '../searchStocks';
import { normalizeStockCode } from '../stockCode';
import { validateStockCode } from '../validation';

const usNamesake: StockIndexItem = {
  canonicalCode: 'SOL', displayCode: 'SOL', nameZh: 'EMEREN GROUP', market: 'US', assetType: 'stock', active: true, popularity: 100,
};

describe('local assets', () => {
  it('ships only codes the app accepts, each listed once', () => {
    const codes = LOCAL_ASSETS.map((item) => item.canonicalCode);
    expect(new Set(codes).size).toBe(codes.length);
    for (const item of LOCAL_ASSETS) {
      expect(validateStockCode(item.canonicalCode).valid).toBe(true);
      expect(getMarketTag(item.canonicalCode)).toBe(item.market === 'ID' ? 'id' : 'crypto');
    }
  });

  it('gives every bare ticker to exactly one asset', () => {
    const tickers = LOCAL_ASSETS.map((item) => item.aliases?.[0]);
    expect(new Set(tickers).size).toBe(tickers.length);
  });

  it.each([
    ['btc', 'BTC-USD'], ['BTCUSDT', 'BTC-USD'], ['eth/usdt', 'ETH-USD'], ['SUI', 'SUI20947-USD'], [' bbca ', 'BBCA.JK'],
  ])('resolves %s to %s', (typed, code) => {
    expect(resolveLocalAsset(typed)?.canonicalCode).toBe(code);
  });

  it('leaves other tickers alone', () => {
    expect(resolveLocalAsset('AAPL')).toBeNull();
    expect(resolveLocalAsset('')).toBeNull();
  });

  it('suggests the coin first but keeps the US namesake reachable', () => {
    const codes = searchStocks('sol', [usNamesake, ...LOCAL_ASSETS]).map((item) => item.canonicalCode);
    expect(codes[0]).toBe('SOL-USD');
    expect(codes).toContain('SOL');
  });

  it('normalizes and extracts the new code shapes', () => {
    expect(normalizeStockCode('btc-usdt')).toBe('BTC-USD');
    expect(normalizeStockCode('bbca.jk')).toBe('BBCA.JK');
    expect(normalizeStockCode('BRK-B')).toBe('BRK-B');
    expect(extractStockCodesFromMessage('Compare BTC-USD and BBCA.JK')).toEqual(['BTC-USD', 'BBCA.JK']);
  });
});

describe('getMarketTag', () => {
  it.each([
    ['BTC-USD', 'crypto'], ['BBCA.JK', 'id'], ['AAPL', 'us'], ['BRK-B', 'us'], ['7203.T', 'jp'], ['005930.KS', 'kr'],
    ['2330.TW', 'tw'], ['BHP.AX', 'au'], ['HK00700', 'hk'], ['600519', 'cn'], ['sh000300', 'cn'],
  ])('reads %s as %s', (code, tag) => {
    expect(getMarketTag(code)).toBe(tag);
  });
});
