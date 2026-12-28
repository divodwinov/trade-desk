import { describe, expect, it } from 'vitest';
import { FIXED_TEXT, analysisProgressText, fixedText } from '../fixedText';

const PAGES = import.meta.glob<string>('../../pages/*.tsx', { query: '?raw', import: 'default', eager: true });
const placeholders = (text: string) => (text.match(/\{\d\}/g) ?? []).sort().join();

describe('fixedText', () => {
  it('has English and Indonesian for every tx() call', () => {
    const calls = Object.values(PAGES).flatMap((source) =>
      [...source.matchAll(/\btx\(\s*'((?:[^'\\]|\\.)*)'/g)].map((match) => match[1]),
    );
    expect(calls.length).toBeGreaterThan(100);
    expect(calls.filter((text) => !(text in FIXED_TEXT))).toEqual([]);
  });

  it('keeps every placeholder and leaves no Chinese', () => {
    for (const [chinese, translations] of Object.entries(FIXED_TEXT)) {
      for (const text of translations) {
        expect(placeholders(text), chinese).toBe(placeholders(chinese));
        expect(text).not.toMatch(/[\u4e00-\u9fff]/);
      }
    }
  });

  it('fills values and keeps Chinese for the Chinese interface', () => {
    expect(fixedText('id', '已创建告警规则「{0}」', 'BBCA')).toBe('Aturan peringatan “BBCA” dibuat');
    expect(fixedText('zh', '已创建告警规则「{0}」', 'BBCA')).toBe('已创建告警规则「BBCA」');
  });

  it('translates analysis progress and leaves unknown messages alone', () => {
    expect(analysisProgressText('id', 'Bank Central Asia Tbk：LLM 已接收请求，等待响应')).toBe('Bank Central Asia Tbk: AI sedang menganalisis');
    expect(analysisProgressText('en', 'BTC-USD：LLM 正在生成分析结果（已接收 120 字符）')).toBe('BTC-USD: The AI is writing the report (120 characters so far)');
    expect(analysisProgressText('id', 'BBCA：报告字段不完整，正在补全重试（1/2）')).toBe('BBCA: Laporan belum lengkap; meminta ulang (1/2)');
    expect(analysisProgressText('id', '分析完成')).toBe('Analisis selesai');
    expect(analysisProgressText('id', 'custom')).toBe('custom');
  });
});
