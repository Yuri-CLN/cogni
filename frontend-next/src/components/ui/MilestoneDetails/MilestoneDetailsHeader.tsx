'use client';

import { IconMessage2 } from '@tabler/icons-react';
import React from 'react';
import type { MilestoneTab } from './types';
import { CardHeader, Tabs } from '@/components/ui';

interface MilestoneDetailsHeaderProps {
  activeTab: MilestoneTab;
  onTabChange: (tab: MilestoneTab) => void;
}

export const MilestoneDetailsHeader: React.FC<MilestoneDetailsHeaderProps> = ({
  activeTab,
  onTabChange,
}) => {
  const tabs = [{ key: 'comments' as const, label: 'Comments', icon: IconMessage2 }];

  return (
    <CardHeader
      divider
      size='none'
      style={{
        '--card-header-height': 'var(--space-8)',
        paddingBottom: '0',
        marginBottom: '0',
      }}
    >
      <Tabs.Root value={activeTab} onValueChange={(value) => onTabChange(value as MilestoneTab)}>
        <Tabs.List className='tabs__list_header'>
          {tabs.map(({ key, label, icon: Icon }) => (
            <Tabs.Trigger key={key} value={key} icon={<Icon size={16} />}>
              {label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </Tabs.Root>
    </CardHeader>
  );
};
