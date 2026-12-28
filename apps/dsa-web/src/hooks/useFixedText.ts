import { useCallback } from 'react';
import { useUiLanguage } from '../contexts/UiLanguageContext';
import { fixedText, type FixedTextFn } from '../i18n/fixedText';

/** Translate text that is written as fixed Chinese in the page. */
export function useFixedText(): FixedTextFn {
  const { language } = useUiLanguage();
  return useCallback((chinese, ...values) => fixedText(language, chinese, ...values), [language]);
}
