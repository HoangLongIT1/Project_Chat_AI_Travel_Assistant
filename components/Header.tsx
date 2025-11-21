
import React from 'react';
import { useLanguage } from '../LanguageContext';

const Header: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { t } = useLanguage();

  return (
    <header className="bg-gradient-to-r from-brand-primary to-brand-secondary text-white p-6 shadow-md">
      <div className="max-w-4xl mx-auto flex justify-between items-center">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{t('headerTitle')}</h1>
          <p className="mt-1 text-lg text-brand-light">{t('headerSubtitle')}</p>
        </div>
        {children}
      </div>
    </header>
  );
};

export default Header;