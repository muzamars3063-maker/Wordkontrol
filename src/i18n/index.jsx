import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import uz from './uz.js';
import en from './en.js';
import ru from './ru.js';

const dictionaries = { uz, en, ru };
const STORAGE_KEY = 'wordkontrol:lang';

export const LANGUAGES = [
  { code: 'uz', label: 'O\u2019zbekcha' },
  { code: 'en', label: 'English' },
  { code: 'ru', label: '\u0420\u0443\u0441\u0441\u043a\u0438\u0439' },
];

const I18nContext = createContext(null);

function lookup(dict, key) {
  return key.split('.').reduce((acc, part) => {
    return acc && typeof acc === 'object' ? acc[part] : undefined;
  }, dict);
}

export function translate(dict, key, params = {}) {
  const value = lookup(dict, key);
  if (typeof value !== 'string') return key;
  return value.replace(/\{(\w+)\}/g, (match, name) => {
    return params[name] !== undefined ? String(params[name]) : match;
  });
}

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return dictionaries[saved] ? saved : 'uz';
    } catch (error) {
      return 'uz';
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (error) {
      /* storage to\u2019la bo\u2019lsa jim o\u2019tamiz */
    }
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      dict: dictionaries[lang],
      t: (key, params) => translate(dictionaries[lang], key, params),
    }),
    [lang]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error('useI18n must be used inside I18nProvider');
  return context;
}
