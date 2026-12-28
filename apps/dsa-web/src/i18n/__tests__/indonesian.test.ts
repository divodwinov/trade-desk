import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import dictionary from '../id.json';
import { enText, hasIndonesianText, toIndonesian, uiLocale, withIndonesian } from '../indonesian';
import { UI_TEXT } from '../uiText';

const VALUE_KEYS = new Set(['value', 'id', 'type', 'code']);
const SOURCES = Object.entries(
  import.meta.glob<string>(['/src/**/*.{ts,tsx}', '!/src/**/__tests__/**'], { query: '?raw', import: 'default', eager: true }),
);

function propertyName(node: ts.Node): string {
  return ts.isPropertyAssignment(node) && (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name))
    ? node.name.text
    : '';
}

function isDisplayText(text: string): boolean {
  return /[A-Za-z]{2}/.test(text);
}

/** Every English string the UI can turn into Indonesian, with the file that uses it. */
function collectEnglishText(): Map<string, string> {
  const found = new Map<string, string>();
  for (const [file, content] of SOURCES) {
    if (!/enText\(|withIndonesian\(|toIndonesian\(/.test(content) || file.endsWith('indonesian.ts')) continue;
    const source = ts.createSourceFile(file, content, ts.ScriptTarget.Latest, true);
    const variables = new Map<string, ts.Expression>();

    const collect = (node: ts.Node): void => {
      if (ts.isPropertyAssignment(node)) {
        if (!(VALUE_KEYS.has(propertyName(node)) && ts.isStringLiteral(node.initializer))) collect(node.initializer);
        return;
      }
      if (ts.isArrowFunction(node)) return;
      if (ts.isBinaryExpression(node) && /^[!=]==$/.test(node.operatorToken.getText(source))) return;
      if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && isDisplayText(node.text)) {
        found.set(node.text, file);
      }
      if (ts.isIdentifier(node) && variables.has(node.text)) return;
      ts.forEachChild(node, collect);
    };
    const visit = (node: ts.Node): void => {
      if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
        variables.set(node.name.text, node.initializer);
        if (/^EN_[A-Z_]+$/.test(node.name.text)) collect(node.initializer);
      }
      if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
        const callee = node.expression.text;
        if (callee === 'enText' && node.arguments[1]) collect(node.arguments[1]);
        if (callee === 'toIndonesian' || callee === 'withIndonesian') {
          const argument = ts.isAsExpression(node.arguments[0]) ? node.arguments[0].expression : node.arguments[0];
          const table = callee === 'withIndonesian' && ts.isObjectLiteralExpression(argument)
            ? argument.properties.find((property) => property.name?.getText(source) === 'en')
            : argument;
          const english = table && ts.isPropertyAssignment(table) ? table.initializer : table;
          const name = english && (ts.isIdentifier(english) || ts.isShorthandPropertyAssignment(english))
            ? english.getText(source)
            : null;
          const target = name ? variables.get(name) : english;
          if (target) collect(target);
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return found;
}

describe('Indonesian UI text', () => {
  it('translates every English string the UI shows', () => {
    const english = collectEnglishText();
    expect(english.size).toBeGreaterThan(1500);
    const missing = [...english].filter(([text]) => !hasIndonesianText(text));
    expect(missing).toEqual([]);
  });

  it('keeps the same placeholders and surrounding spaces as the English text', () => {
    const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort().join();
    const edges = (text: string) => [/^\s/.test(text), /\s$/.test(text)].join();
    const broken = Object.entries(dictionary).filter(([english, indonesian]) => (
      !indonesian.trim()
      || placeholders(english) !== placeholders(indonesian)
      || edges(english) !== edges(indonesian)
    ));
    expect(broken).toEqual([]);
  });

  it('never leaves Chinese text in the Indonesian table', () => {
    expect(Object.values(UI_TEXT.id).filter((text) => /[\u4e00-\u9fff]/.test(text))).toEqual([]);
  });

  it('translates labels but keeps API values', () => {
    const table = withIndonesian({ zh: [{ value: 'Cancel', label: '取消' }], en: [{ value: 'Cancel', label: 'Cancel' }] });
    expect(table.id).toEqual([{ value: 'Cancel', label: 'Batal' }]);
    expect(toIndonesian({ nested: ['Cancel', 3, null] })).toEqual({ nested: ['Batal', 3, null] });
  });

  it('fills parameters and falls back to English for unknown text', () => {
    expect(enText('id', 'Added {code} to watchlist', { code: 'BBCA' })).toBe('BBCA ditambahkan ke daftar pantauan');
    expect(enText('en', 'Added {code} to watchlist', { code: 'BBCA' })).toBe('Added BBCA to watchlist');
    expect(enText('id', 'No such text')).toBe('No such text');
  });

  it('maps UI languages to locales', () => {
    expect([uiLocale('id'), uiLocale('en'), uiLocale('zh')]).toEqual(['id-ID', 'en-US', 'zh-CN']);
  });
});
