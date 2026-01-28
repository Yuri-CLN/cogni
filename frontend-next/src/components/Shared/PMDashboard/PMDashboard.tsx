'use client';

import { IconAlertCircle, IconFolder, IconUsers } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import React from 'react';
import { ProjectStatusCard } from './components/ProjectStatusCard';
import { RecentProjectsCard } from './components/RecentProjectsCard';
import { TeamOverviewCard } from './components/TeamOverviewCard';
import { usePMDashboard } from './hooks/usePMDashboard';
import { Card, CardContent, CardHeader, EmptyContent, Flex, Loader } from '@/components/ui';
import { ROUTES } from '@/constants/routes';

export const PMDashboard = () => {
  const router = useRouter();
  const {
    recentProjects,
    projects,
    metrics,
    userLanguageBreakdown,
    projectLanguageBreakdown,
    totalProjectsCount,
    loading,
    error,
  } = usePMDashboard();

  const handleCreateProject = () => router.push('/projects-create');
  const handleTranslateNow = () => router.push(ROUTES.TRANSLATE_NOW);

  if (loading) {
    return (
      <div className='pm-dashboard__wrapper'>
        <div className='pm-dashboard__grid'>
          <Card variant='contained' color='secondary' size='medium'>
            <CardHeader startSlot={<IconFolder />} cardTitle='Recent Projects' />
            <CardContent className='pm-dashboard__card-content--loading'>
              <EmptyContent
                icon={<Loader size='lg' />}
                title='Loading projects...'
                state='info'
                size='small'
                disableAnimation
              />
            </CardContent>
          </Card>
          <Flex direction='column' gap='4'>
            <Card variant='contained' color='secondary' size='medium'>
              <CardHeader startSlot={<IconUsers />} cardTitle='Team Overview' />

              <CardContent className='pm-dashboard__card-content--loading'>
                <EmptyContent
                  icon={<Loader size='lg' />}
                  title='Loading dashboard...'
                  state='info'
                  size='small'
                  disableAnimation
                />
              </CardContent>
            </Card>
          </Flex>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='pm-dashboard__wrapper'>
        <div className='pm-dashboard__grid'>
          <Card variant='contained' color='secondary' size='medium'>
            <CardHeader startSlot={<IconFolder />} cardTitle='Recent Projects' />
            <CardContent>
              <EmptyContent
                size='small'
                withIconBox
                icon={<IconAlertCircle />}
                title='Error loading projects'
                description={error}
                state='error'
              />
            </CardContent>
          </Card>
          <Flex direction='column' gap='4'>
            <Card variant='contained' color='secondary' size='medium'>
              <CardHeader startSlot={<IconUsers />} cardTitle='Team Overview' />

              <CardContent>
                <EmptyContent
                  size='small'
                  withIconBox
                  icon={<IconAlertCircle />}
                  title='Error loading dashboard'
                  description={error}
                  state='error'
                />
              </CardContent>
            </Card>
          </Flex>
        </div>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className='pm-dashboard__wrapper'>
        <div className='pm-dashboard__grid'>
          <Card variant='contained' color='secondary' size='medium'>
            <CardHeader startSlot={<IconFolder />} cardTitle='Recent Projects' />
            <CardContent>
              <EmptyContent
                size='small'
                withIconBox
                icon={<IconAlertCircle />}
                title='Projects not found'
                state='error'
              />
            </CardContent>
          </Card>
          <Flex direction='column' gap='4'>
            <Card variant='contained' color='secondary' size='medium'>
              <CardHeader startSlot={<IconUsers />} cardTitle='Team Overview' />
              <CardContent>
                <EmptyContent
                  size='small'
                  withIconBox
                  icon={<IconAlertCircle />}
                  title='No data available'
                  state='error'
                />
              </CardContent>
            </Card>
          </Flex>
        </div>
      </div>
    );
  }

  return (
    <div className='pm-dashboard__wrapper'>
      <div className='pm-dashboard__grid'>
        <RecentProjectsCard
          recentProjects={recentProjects}
          loading={loading}
          onCreateProject={handleCreateProject}
          onTranslateNow={handleTranslateNow}
        />
        <Flex direction='column' gap='4'>
          <TeamOverviewCard
            users={[]}
            metrics={metrics}
            userLanguageBreakdown={userLanguageBreakdown}
            projectLanguageBreakdown={projectLanguageBreakdown}
          />
          <ProjectStatusCard projects={projects} totalCount={totalProjectsCount} />
        </Flex>
      </div>
    </div>
  );
};
