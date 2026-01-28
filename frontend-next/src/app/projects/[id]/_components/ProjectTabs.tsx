'use client';

import { IconSettings } from '@tabler/icons-react';
import { Tabs } from '@/components/ui';

export function ProjectTabs() {
  return (
    <Tabs.List className='tabs__list_header project-detail__tabs'>
      <Tabs.Trigger value='overview' icon={<IconSettings />}>
        Overview
      </Tabs.Trigger>
    </Tabs.List>
  );
}
