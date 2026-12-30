import { createContext, useContext } from 'react';
import en from '../../locales/en.json';
import type { Locale } from './types';

type Texts = { [key: string]: string | Texts };

/** Texts that a translation does not have yet stay in English. */
const merge = (base: Texts, texts: Texts): Texts =>
  Object.fromEntries(
    Object.entries(base).map(([key, text]) => {
      const value = texts[key];
      if (typeof text === 'object') return [key, merge(text, typeof value === 'object' ? value : {})];
      return [key, typeof value === 'string' ? value : text];
    })
  );

export const parseLocale = (json: unknown): Locale => {
  try {
    return merge(en, JSON.parse(json as string) ?? {}) as Locale;
  } catch {
    return en;
  }
};

export const LocaleContext = createContext<Locale>(en);
export const useLocale = () => useContext(LocaleContext);
