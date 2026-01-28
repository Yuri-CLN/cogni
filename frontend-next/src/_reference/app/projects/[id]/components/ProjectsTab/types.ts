import type { AccessKey } from '@/permissions';
import type { AppIcon } from '@/types/icons';

export type ProjectTabKey =
  | 'overview'
  | 'workflow'
  | 'timelines'
  | 'milestones'
  | 'team'
  | 'communications';

export type ProjectTabDefinition = {
  key: ProjectTabKey;
  label: string;
  icon: AppIcon;
  accessKey?: AccessKey;
};
