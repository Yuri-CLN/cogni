'use client';

import { getAvailableProjectTabs } from './helpers';
import { Tabs } from '@/components/ui';
import { useAppSelector } from '@/store/hooks';
import { selectAccess } from '@/store/selectors/userSelectors';

export function ProjectTabs() {
  const access = useAppSelector(selectAccess);
  const visibleTabs = getAvailableProjectTabs(access ?? ({} as any));

  return (
    <Tabs.List className='tabs__list_header'>
      {visibleTabs.map(({ key, label, icon: Icon }) => (
        <Tabs.Trigger key={key} value={key} icon={<Icon />}>
          {label}
        </Tabs.Trigger>
      ))}
    </Tabs.List>
  );
}
