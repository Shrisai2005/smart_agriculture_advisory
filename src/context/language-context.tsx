
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { languages, Language } from '@/lib/i18n';

type LanguageContextType = {
  language: Language;
  setLanguage: (language: Language) => void;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>('en');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedLanguage = localStorage.getItem('sasyarakshak_language') as Language;
      if (storedLanguage && languages.some(l => l.value === storedLanguage)) {
        setLanguageState(storedLanguage);
      }
    } catch (error) {
      console.error("Failed to parse language from localStorage", error);
      localStorage.removeItem('sasyarakshak_language');
    } finally {
        setIsLoaded(true);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    localStorage.setItem('sasyarakshak_language', lang);
    setLanguageState(lang);
  };
  
  if (!isLoaded) {
    return null; // or a loading spinner
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
