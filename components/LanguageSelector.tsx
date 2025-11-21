
import React from 'react';
import { LanguageIcon } from './icons/LanguageIcon';
import { useLanguage } from '../LanguageContext';
import { supportedLanguages } from '../translations';

const LanguageSelector: React.FC = () => {
  const { languageCode, setLanguageCode } = useLanguage();

  return (
    <div className="relative">
      <label htmlFor="language-select" className="sr-only">Select language</label>
      <LanguageIcon />
      <select
        id="language-select"
        value={languageCode}
        onChange={(e) => setLanguageCode(e.target.value as any)}
        className="w-full appearance-none bg-white/20 rounded-md py-2 pl-9 pr-4 text-white font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/50"
      >
        {supportedLanguages.map(lang => (
          <option key={lang.code} value={lang.code} className="bg-white text-gray-800">
            {lang.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default LanguageSelector;