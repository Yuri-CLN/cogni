'use client';

import { IconFolder, IconX } from '@tabler/icons-react';
import clsx from 'clsx';
import type { ProjectsMetrics } from '../hooks/useProjectsDashboard';
import { Badge, Button, CardHeader } from '@/components/ui';

interface ProjectsHeaderProps {
  metrics: ProjectsMetrics;
  filter: string | null;
  onClearFilter: () => void;
}

export function ProjectsHeader({ metrics, filter, onClearFilter }: ProjectsHeaderProps) {
  void metrics;
  return (
    <CardHeader
      startSlot={<IconFolder />}
      cardTitle={
        <>
          Projects Overview
          {filter && (
            <Badge
              ml='2'
              endIcon={
                <Button isIconOnly size='xsmall' variant='ghost' onClick={onClearFilter}>
                  <IconX />
                </Button>
              }
            >
              <span>Filtered: {filter}</span>
            </Badge>
          )}
        </>
      }
    />
  );
}

export function ProjectsMetricsDisplay({
  metrics,
  filter,
}: {
  metrics: ProjectsMetrics;
  filter: string | null;
}) {
  return (
    <div className='client-dashboard__header'>
      <h3 className='client-dashboard__header-title'></h3>
      <div
        className={clsx(
          'client-dashboard__header-subtitle',
          'client-dashboard__header-subtitle-with-margin',
        )}
      >
        <span>
          {metrics.totalProjects} {filter ? 'filtered' : 'total'} projects
        </span>
        <span>{metrics.totalWordCount.toLocaleString()} words</span>
      </div>
      {metrics.activeProjects > 0 && (
        <div className='client-dashboard__active-conversations'>
          <div className='client-dashboard__active-conversations-dot' />
          {metrics.activeProjects} active projects today
        </div>
      )}
    </div>
  );
}
