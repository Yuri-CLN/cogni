import {
  IconClock,
  IconGitBranch,
  IconMessage2,
  IconSettings,
  IconTarget,
  IconUsers,
} from '@tabler/icons-react';
import type { ProjectTabDefinition, ProjectTabKey } from './types';
import type { AccessMap } from '@/permissions';
import { ACCESS_KEYS } from '@/permissions';

export const PROJECT_TABS: readonly ProjectTabDefinition[] = [
  { key: 'overview', label: 'Overview', icon: IconSettings },
  { key: 'workflow', label: 'Workflow', icon: IconGitBranch, accessKey: ACCESS_KEYS.TASKS },
  { key: 'milestones', label: 'Milestones', icon: IconTarget, accessKey: ACCESS_KEYS.MILESTONES },
  { key: 'timelines', label: 'Timeline', icon: IconClock, accessKey: ACCESS_KEYS.TASKS },
  { key: 'team', label: 'Team', icon: IconUsers, accessKey: ACCESS_KEYS.USERS },
  { key: 'communications', label: 'Communications', icon: IconMessage2 },
];

/**
 * Single source of truth for project tab access
 */
export function getAvailableProjectTabs(access: AccessMap): ProjectTabDefinition[] {
  return PROJECT_TABS.filter((tab) => !tab.accessKey || access[tab.accessKey]?.canRead);
}

export function getInitialProjectTab(
  searchParams: URLSearchParams,
  access: AccessMap,
): ProjectTabKey {
  const availableTabs = getAvailableProjectTabs(access).map((tab) => tab.key);
  const tabFromUrl = searchParams.get('tab') as ProjectTabKey | null;

  if (tabFromUrl && availableTabs.includes(tabFromUrl)) {
    return tabFromUrl;
  }

  return availableTabs[0] ?? 'overview';
}
