'use client';

import clsx from 'clsx';
import { IconAlertCircle } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import React from 'react';
import { ProjectsHeader, ProjectsMetricsDisplay } from './components/ProjectsHeader';
import { ProjectsStatusDistribution } from './components/ProjectsStatusDistribution';
import { RecentProjectsList } from './components/RecentProjectsList';
import { useProjectsDashboard } from './hooks/useProjectsDashboard';
import { Card, CardContent, EmptyContent, Inset, Loader } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectProjectsFilter } from '@/store/selectors/bidsFilterSelectors';
import { setProjectsFilter } from '@/store/slices/bidsFilterSlice';

interface ClientProjectsDashboardProps {
  className?: string;
}

export const ClientProjectsDashboard: React.FC<ClientProjectsDashboardProps> = ({ className }) => {
  const dispatch = useAppDispatch();
  const projectsFilter = useAppSelector(selectProjectsFilter);
  const router = useRouter();
  const { statusDistribution, recentProjects, metrics, loading, error } = useProjectsDashboard();

  const handleClearFilter = () => {
    dispatch(setProjectsFilter(null));
  };

  const handleStatusClick = (status: string) => {
    dispatch(setProjectsFilter(status.toLowerCase()));
    router.push(ROUTES.CLIENT_PROJECTS);
  };

  if (loading) {
    return (
      <Card color='secondary' variant='contained'>
        <ProjectsHeader
          metrics={metrics}
          filter={projectsFilter}
          onClearFilter={handleClearFilter}
        />
        <EmptyContent
          icon={<Loader size='lg' />}
          title='Loading projects...'
          state='info'
          size='small'
          disableAnimation
        />
      </Card>
    );
  }

  if (error) {
    return (
      <Card color='secondary' variant='contained'>
        <ProjectsHeader
          metrics={metrics}
          filter={projectsFilter}
          onClearFilter={handleClearFilter}
        />

        <EmptyContent
          size={'small'}
          withIconBox
          icon={<IconAlertCircle />}
          title='Error fetching projects'
          description={error}
          state='error'
        />
      </Card>
    );
  }

  return (
    <Card
      size='medium'
      className={clsx(className, 'client-dashboard__card')}
      variant='contained'
      color='secondary'
    >
      <ProjectsHeader metrics={metrics} filter={projectsFilter} onClearFilter={handleClearFilter} />
      <Inset side='x'>
        <Card variant='contained'>
          <CardContent className='client-dashboard__card-content'>
            <ProjectsMetricsDisplay metrics={metrics} filter={projectsFilter} />
            <ProjectsStatusDistribution
              statusDistribution={statusDistribution}
              totalProjects={metrics.totalProjects}
              filter={projectsFilter}
              onStatusClick={handleStatusClick}
            />
          </CardContent>
        </Card>
      </Inset>
      <RecentProjectsList projects={recentProjects} />
    </Card>
  );
};
