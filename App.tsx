import React, { useState } from 'react';
import TextSuggestion from './components/TextSuggestion';
import ImageIdentification from './components/ImageIdentification';
import Header from './components/Header';
import TabSelector from './components/TabSelector';
import LanguageSelector from './components/LanguageSelector';
import { useLanguage } from './LanguageContext';
import { supportedLanguages } from './translations';

type ActiveTab = 'text' | 'image';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('text');
  const { languageCode } = useLanguage();

  const languageName = supportedLanguages.find(lang => lang.code === languageCode)?.name || 'English';

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
      <Header>
        <LanguageSelector />
      </Header>
      <main className="max-w-4xl mx-auto p-4 md:p-8">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <TabSelector activeTab={activeTab} setActiveTab={setActiveTab} />
          <div className="p-6 md:p-8 bg-white">
            {activeTab === 'text' ? <TextSuggestion language={languageName} /> : <ImageIdentification language={languageName} />}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;