'use client';

import { IconDirections, IconMessage, IconSettings, IconSubtask } from '@tabler/icons-react';
import React from 'react';
import type { AssignmentTab } from './types';
import { CardHeader, Tabs } from '@/components/ui';

interface AssignmentDetailsHeaderProps {
  activeTab: AssignmentTab;
  onTabChange: (tab: AssignmentTab) => void;
}

export const AssignmentDetailsHeader: React.FC<AssignmentDetailsHeaderProps> = ({
  activeTab,
  onTabChange,
}) => {
  const tabs = [
    { key: 'details' as const, label: 'Details', icon: IconSettings },
    { key: 'actions' as const, label: 'Actions', icon: IconDirections },
    { key: 'comments' as const, label: 'Comments', icon: IconMessage },
    { key: 'issues' as const, label: 'Issues', icon: IconSubtask },
  ];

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
      <Tabs.Root value={activeTab} onValueChange={(value) => onTabChange(value as AssignmentTab)}>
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
