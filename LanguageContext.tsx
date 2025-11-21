
import React, { createContext, useState, useContext, ReactNode } from 'react';
import { translations } from '../translations';

type LanguageCode = keyof typeof translations;

interface LanguageContextType {
  languageCode: LanguageCode;
  setLanguageCode: (code: LanguageCode) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [languageCode, setLanguageCode] = useState<LanguageCode>('en');

  const t = (key: string): string => {
    return translations[languageCode][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ languageCode, setLanguageCode, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
