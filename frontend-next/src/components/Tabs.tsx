import * as Tabs from '@radix-ui/react-tabs';
import React, { useState } from 'react';

interface ITabItem {
  value: string;
  label: string;
  content: React.ReactNode;
  disabled?: boolean;
}

interface ITabsComponentProps {
  tabs: ITabItem[];
  defaultValue?: string;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

const TabsComponent: React.FC<ITabsComponentProps> = ({
  tabs,
  defaultValue,
  orientation = 'horizontal',
  className = '',
}) => {
  const [activeTab, setActiveTab] = useState(defaultValue || tabs[0]?.value || '');

  return (
    <Tabs.Root
      className={`tabs ${className} ${orientation === 'vertical' ? 'tabs--vertical' : ''}`}
      defaultValue={defaultValue || tabs[0]?.value}
      orientation={orientation}
      value={activeTab}
      onValueChange={setActiveTab}
    >
      <Tabs.List className='tabs__list' aria-label='Manage your content'>
        {tabs.map((tab) => (
          <Tabs.Trigger
            key={tab.value}
            className={`tabs__trigger ${tab.disabled ? 'tabs__trigger--disabled' : ''}`}
            value={tab.value}
            disabled={tab.disabled}
          >
            {tab.label}
          </Tabs.Trigger>
        ))}
        <div className='tabs__indicator' data-active-tab={activeTab} />
      </Tabs.List>

      {tabs.map((tab) => (
        <Tabs.Content key={tab.value} className='tabs__content' value={tab.value}>
          {tab.content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
};

export default TabsComponent;
