'use client';

import { useState } from 'react';

type Tab = {
  key: string;
  label: string;
  content: React.ReactNode;
};

type TabControllerProps = {
  tabs: Tab[];
};

const TabController = ({ tabs }: TabControllerProps) => {
  const [activeTab, setActiveTab] = useState<Tab>(tabs[0]);

  const handleTabClick = (tab: Tab) => {
    setActiveTab(tab);
  };

  return (
    <div className='w-full'>
      <div className='flex border-b border-gray-300 mb-6 overflow-x-auto whitespace-nowrap scrollbar-hidden'>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleTabClick(tab)}
            className={`min-w-[6.25rem] py-2 text-md font-semibold transition-colors duration-200 ${
              tab.key === activeTab.key
                ? 'border-b-2 border-primary text-primary font-bold'
                : 'text-secondary hover:text-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab.content}
    </div>
  );
};

export default TabController;
