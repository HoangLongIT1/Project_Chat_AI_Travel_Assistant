
import React from 'react';
import { TextIcon } from './icons/TextIcon';
import { ImageIcon } from './icons/ImageIcon';
import { useLanguage } from '../LanguageContext';

type ActiveTab = 'text' | 'image';

interface TabSelectorProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

const TabSelector: React.FC<TabSelectorProps> = ({ activeTab, setActiveTab }) => {
  const { t } = useLanguage();

  const tabs = [
    { id: 'text', label: t('tabSuggestByText'), icon: <TextIcon /> },
    { id: 'image', label: t('tabIdentifyByImage'), icon: <ImageIcon /> },
  ];

  const getTabClass = (tabId: ActiveTab) => {
    const baseClasses = "flex-1 flex items-center justify-center gap-2 py-4 px-2 text-sm md:text-base font-medium transition-colors duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-secondary focus:ring-opacity-50";
    if (activeTab === tabId) {
      return `${baseClasses} bg-brand-light text-brand-primary border-b-4 border-brand-primary`;
    }
    return `${baseClasses} text-gray-500 hover:bg-gray-100 hover:text-gray-700`;
  };

  return (
    <div className="flex border-b border-gray-200 bg-white">
      {tabs.map(tab => (
        <button key={tab.id} onClick={() => setActiveTab(tab.id as ActiveTab)} className={getTabClass(tab.id as ActiveTab)}>
          {tab.icon}
          <span className="hidden sm:inline">{tab.label}</span>
          <span className="sm:hidden">{tab.id.charAt(0).toUpperCase() + tab.id.slice(1)}</span>
        </button>
      ))}
    </div>
  );
};

export default TabSelector;