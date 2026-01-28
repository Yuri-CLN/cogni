'use client';

import { IconCalendar, IconTable } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { ClientProjectTimelineCard } from './_components/ClientProjectTimelineCard';
import { ClientProjectsDataGrid } from './_components/ClientProjectsDataGrid';
import { ClientProjectsStatusLegend } from './_components/ClientProjectsStatusLegend';
import { ClientProjectsTimelineCardsSkeleton } from './_components/ClientProjectsTimelineCardsSkeleton';
import { CardHeader, Container, Flex, SegmentedControl } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useRouteGuard } from '@/hooks/useRouteGuard';
import type { IClientProjectData } from '@/services/queriesFn/clientProjectsFn';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectProjectsFilter } from '@/store/selectors/bidsFilterSelectors';
import {
  selectCurrentOrganization,
  selectOrganizationsLoading,
} from '@/store/selectors/organizationsSelectors';
import { setProjectsFilter } from '@/store/slices/bidsFilterSlice';
import { useViewMode } from '@/utils/useViewMode';

export default function ClientProjectsPage() {
  useRouteGuard(ROUTES.CLIENT_PROJECTS);

  const router = useRouter();
  const dispatch = useAppDispatch();
  const currentOrganization = useAppSelector(selectCurrentOrganization);
  const organizationsLoading = useAppSelector(selectOrganizationsLoading);
  const projectsFilter = useAppSelector(selectProjectsFilter);
  const [statusFilter, setStatusFilter] = useState<string>(projectsFilter ? projectsFilter : 'all');
  const [timelineProjects, setTimelineProjects] = useState<IClientProjectData[]>([]);

  const handleProjectsDataGridDataChange = (data: IClientProjectData[]) => {
    setTimelineProjects(data);
  };

  // Use universal view mode hook
  const { viewMode, handleViewModeChange } = useViewMode({
    storageKey: 'client-projects-view-mode',
    defaultView: 'table',
    validViews: ['table', 'timeline'] as const,
    alwaysIncludeQueryParam: true,
  });

  // Sync statusFilter with projectsFilter from store
  useEffect(() => {
    if (projectsFilter) {
      setStatusFilter(projectsFilter);
    } else {
      setStatusFilter('all');
    }
  }, [projectsFilter]);

  // Clear filters when leaving the page
  useEffect(() => {
    return () => {
      dispatch(setProjectsFilter(null));
    };
  }, [dispatch]);

  const handleProjectClick = useCallback(
    (projectId: number) => {
      router.push(`/client-projects/${projectId}`);
    },
    [router],
  );

  if (!currentOrganization) {
    return (
      <Container size='expand' className='client-projects__section page__container'>
        <CardHeader divider size='large' cardTitle='No organization selected' />
        <div style={{ padding: '2rem', textAlign: 'center' }}>
          Please select an organization to view projects.
        </div>
      </Container>
    );
  }

  return (
    <Container size='expand' className='client-projects__section page__container'>
      <CardHeader
        divider
        size='large'
        cardTitle='Projects'
        description='View your translation projects'
        endSlot={
          <Flex direction='column' gap='3' style={{ width: '100%' }}>
            <Flex
              columns='2'
              a='end'
              style={{
                gap: 'var(--space-2)',
                width: '100%',
                alignItems: 'center',
              }}
            >
              <SegmentedControl
                items={[
                  { value: 'table', label: 'Table', icon: <IconTable size={16} /> },
                  {
                    value: 'timeline',
                    label: 'Timeline',
                    icon: <IconCalendar size={16} />,
                  },
                ]}
                value={viewMode}
                onValueChange={(value) => handleViewModeChange(value as 'table' | 'timeline')}
                size='medium'
              />
            </Flex>
          </Flex>
        }
      />

      {viewMode === 'table' ? (
        <>
          {/* New DataGrid Table */}
          <ClientProjectsDataGrid
            searchQuery=''
            statusFilter={statusFilter}
            onRowClick={handleProjectClick}
            organizationId={currentOrganization?.id}
            loading={organizationsLoading}
            onDataChange={handleProjectsDataGridDataChange}
          />
        </>
      ) : (
        <>
          <ClientProjectsStatusLegend projects={timelineProjects} />
          <ClientProjectsDataGrid
            searchQuery=''
            statusFilter={statusFilter}
            organizationId={currentOrganization?.id}
            loading={organizationsLoading}
            onDataChange={handleProjectsDataGridDataChange}
            view='custom'
            enableColumnVisibility={false}
            stickyHeader={false}
            scrollMode='container'
            itemsContainerStyle={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '12px',
            }}
            customLoadingContent={<ClientProjectsTimelineCardsSkeleton />}
            renderItem={({ row }) => <ClientProjectTimelineCard project={row} />}
          />
        </>
      )}
    </Container>
  );
}
