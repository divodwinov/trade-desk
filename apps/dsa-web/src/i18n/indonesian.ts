import dictionary from './id.json';

/**
 * Indonesian UI text, keyed by the English source string.
 *
 * The English tables stay the single source of keys: `withIndonesian` derives the `id` branch from
 * the `en` branch, and `src/i18n/__tests__/indonesian.test.ts` fails when a string has no translation.
 */
const DICTIONARY: Readonly<Record<string, string>> = dictionary;

/** Properties that carry API values rather than display text. */
const VALUE_KEYS = new Set(['value', 'id', 'type', 'code']);

export function hasIndonesianText(english: string): boolean {
  return Object.hasOwn(DICTIONARY, english);
}

export function translateToIndonesian(english: string): string {
  return hasIndonesianText(english) ? DICTIONARY[english] : english;
}

export function toIndonesian<T>(value: T): T {
  if (typeof value === 'string') return translateToIndonesian(value) as T;
  if (Array.isArray(value)) return value.map((item) => toIndonesian(item)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        VALUE_KEYS.has(key) && typeof item === 'string' ? item : toIndonesian(item),
      ]),
    ) as T;
  }
  return value;
}

export function withIndonesian<T extends { en: unknown }>(table: T): T & { id: T['en'] } {
  return { ...table, id: toIndonesian(table.en) };
}

/** Text for a non-Chinese UI language: English as written, or its Indonesian translation. */
export function enText(
  language: string | null | undefined,
  english: string,
  params?: Record<string, string | number>,
): string {
  const template = language === 'id' ? translateToIndonesian(english) : english;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (
    Object.hasOwn(params, key) ? String(params[key]) : match
  ));
}

/**
 * Digits follow the same style everywhere (7,500 and +1.35%), as Indonesian trading apps do, so prices
 * never mix with the dot-decimal percentages and model output shown next to them.
 */
export function uiNumberLocale(language: string | null | undefined): 'zh-CN' | 'en-US' {
  return language === 'zh' ? 'zh-CN' : 'en-US';
}

/** Locale for dates and times. */
export function uiLocale(language: string | null | undefined): 'zh-CN' | 'en-US' | 'id-ID' {
  if (language === 'id') return 'id-ID';
  return language === 'zh' ? 'zh-CN' : 'en-US';
}
