import { createContext, useContext, type ReactNode } from 'react';
import { CONTENT } from '../constants';
import type { Language } from '../types';

export const paths = { es: '/', en: '/en/' } as const;

const LanguageContext = createContext<Language>('es');

export function LanguageProvider({ language, children }: { language: Language; children: ReactNode }) {
  return <LanguageContext.Provider value={language}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const language = useContext(LanguageContext);
  return { language, t: CONTENT[language], alternate: paths[language === 'es' ? 'en' : 'es'] };
}
