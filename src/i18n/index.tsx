import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react';
import type { AppLanguage } from '../types/app';
import { en } from './en';
import { hi } from './hi';
import { ta } from './ta';
import { te } from './te';
import { SUPPORTED_LANGUAGES, type TranslationDictionary } from './types';

export { SUPPORTED_LANGUAGES, type TranslationDictionary };

const DICTIONARIES: Record<AppLanguage, TranslationDictionary> = {
  en,
  hi,
  ta,
  te,
};

function getByPath(obj: unknown, path: string): string | undefined {
  const parts = path.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof current === 'string' && current.trim().length > 0 ? current : undefined;
}

export function translateKey(
  language: AppLanguage,
  key: string,
  params?: Record<string, string | number>
): string {
  const dict = DICTIONARIES[language] ?? en;
  const raw = getByPath(dict, key) ?? getByPath(en, key) ?? key;
  if (!params) return raw;
  return Object.entries(params).reduce(
    (acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)),
    raw
  );
}

interface I18nContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  dict: TranslationDictionary;
}

const I18nContext = createContext<I18nContextValue>({
  language: 'en',
  setLanguage: () => {},
  t: (key, params) => translateKey('en', key, params),
  dict: en,
});

export function I18nProvider({
  language,
  onChangeLanguage,
  children,
}: {
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const value = useMemo<I18nContextValue>(
    () => ({
      language,
      setLanguage: onChangeLanguage,
      t: (key, params) => translateKey(language, key, params),
      dict: DICTIONARIES[language] ?? en,
    }),
    [language, onChangeLanguage]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
