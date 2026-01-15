import React from 'react';
interface Tab {
  id: string;
  label: string;
  count?: number;
}
interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}
export function Tabs({
  tabs,
  activeTab,
  onChange,
  className = ''
}: TabsProps) {
  return <div className={`flex space-x-1 border-b border-gray-200 ${className}`}>
      {tabs.map(tab => {
      const isActive = activeTab === tab.id;
      return <button key={tab.id} onClick={() => onChange(tab.id)} className={`
              relative flex items-center px-4 py-3 text-sm font-medium transition-colors
              ${isActive ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}
            `}>
            {tab.label}
            {tab.count !== undefined && <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${isActive ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-600'}`}>
                {tab.count}
              </span>}
          </button>;
    })}
    </div>;
}