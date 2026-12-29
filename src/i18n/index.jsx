import { createContext, useContext } from 'react';
import { de } from './de.js';
import { en } from './en.js';

const texts = { de, en };
const LanguageContext = createContext('de');

export const LanguageProvider = LanguageContext.Provider;

export function useI18n() {
  const language = useContext(LanguageContext);
  const number = (value, digits = 2) => {
    const text = value.toLocaleString(language, { minimumFractionDigits: digits, maximumFractionDigits: digits });
    return text.replace('-', '−');
  };
  const percent = (value, digits = 1) => number(value * 100, digits) + (language === 'de' ? '\u00a0%' : '%');
  return { t: texts[language], language, number, percent };
}
