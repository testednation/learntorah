import React, { createContext, useContext, useMemo } from 'react';
import { UiLanguage } from '../types/torah';
import { TRANSLATIONS, TranslationDictionary, UI_LANGUAGES } from './translations';

interface I18nContextValue {
  lang: UiLanguage;
  dir: 'ltr' | 'rtl';
  isRtl: boolean;
  t: TranslationDictionary;
  setLang: (lang: UiLanguage) => void;
}

const I18nContext = createContext<I18nContextValue>({
  lang: 'en',
  dir: 'ltr',
  isRtl: false,
  t: TRANSLATIONS.en,
  setLang: () => {},
});

interface I18nProviderProps {
  lang: UiLanguage;
  onChangeLang: (lang: UiLanguage) => void;
  children: React.ReactNode;
}

export const I18nProvider: React.FC<I18nProviderProps> = ({
  lang,
  onChangeLang,
  children,
}) => {
  const value = useMemo<I18nContextValue>(() => {
    const meta = UI_LANGUAGES.find((l) => l.code === lang) ?? UI_LANGUAGES[0];
    return {
      lang: meta.code,
      dir: meta.dir,
      isRtl: meta.dir === 'rtl',
      t: TRANSLATIONS[meta.code] ?? TRANSLATIONS.en,
      setLang: onChangeLang,
    };
  }, [lang, onChangeLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
