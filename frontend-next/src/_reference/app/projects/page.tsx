'use client';

import { IconChevronDown, IconChevronUp, IconLayoutGrid, IconTable } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ProjectsDataGrid } from './_components/ProjectsDataGrid';
import { ProjectsCardsSkeleton } from './_components/ProjectsCardsSkeleton';
import ProjectsEmptyState from './sections/ProjectsEmptyState';
import { BreakdownBar } from '@/components/ProjectsDashboard/BreakdownBar';
import { useProjectsDashboard } from '@/components/ProjectsDashboard/hooks/useProjectsDashboard';
import { DashboardProjectCard } from '@/components/ProjectsDashboard/DashboardProjectCard';
import { Button, CardHeader, Container, Flex, SegmentedControl, Text } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useRouteGuard } from '@/hooks/useRouteGuard';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCurrentOrganization, selectOrganizationsLoading, } from '@/store/selectors/organizationsSelectors';
import { resetBidState } from '@/store/slices/bidSlice';
import type { Project } from '@/types/AppData';
import { useViewMode } from '@/utils/useViewMode';

export default function ProjectsPage() {
  useRouteGuard(ROUTES.PROJECTS);

  const router = useRouter();
  const dispatch = useAppDispatch();
  const currentOrganization = useAppSelector(selectCurrentOrganization);
  const organizationsLoading = useAppSelector(selectOrganizationsLoading);

  const [statusFilter] = useState<string>('all');
  const [priorityFilter] = useState<string>('all');
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState<boolean>(false);

  const handleProjectsDataGridDataChange = (data: Project[]) => {
    setProjects(data);
  };

  const handleProjectsDataGridLoadingChange = (loading: boolean) => {
    setProjectsLoading(loading);
  };

  const CHARTS_COLLAPSED_STORAGE_KEY = 'projects-charts-collapsed';
  const [chartsCollapsed, setChartsCollapsed] = useState(false);
  const [chartsHasAnimated, setChartsHasAnimated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CHARTS_COLLAPSED_STORAGE_KEY);
      if (stored !== null) {
        setChartsCollapsed(stored === 'true');
      }
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  // Replay chart animations when charts become visible (initial render or after expanding).
  useEffect(() => {
    const chartsVisible = !chartsCollapsed && projects.length > 0;
    if (!chartsVisible) return;

    setChartsHasAnimated(false);
    const timer = setTimeout(() => setChartsHasAnimated(true), 1000);
    return () => clearTimeout(timer);
  }, [chartsCollapsed, projects.length]);

  const toggleChartsCollapsed = () => {
    setChartsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(CHARTS_COLLAPSED_STORAGE_KEY, String(next));
      } catch {
        // Ignore localStorage errors
      }
      return next;
    });
  };

  // Use universal view mode hook
  const { viewMode, handleViewModeChange } = useViewMode({
    storageKey: 'projects-view-mode',
    defaultView: 'table',
    validViews: ['table', 'dashboard'] as const,
    alwaysIncludeQueryParam: true,
  });

  const organizationIdNumber = Number(currentOrganization?.id);
  const hasValidOrganizationId = Number.isFinite(organizationIdNumber);

  // Reset bidStore when leaving the page
  useEffect(() => {
    return () => {
      dispatch(resetBidState());
    };
  }, [dispatch]);

  const {
    statusData,
    timelineData,
    selectedProjects,
    selectedStatus,
    selectedTimeline,
    handleStatusClick,
    handleTimelineClick,
  } = useProjectsDashboard(projects);

  const handleProjectClick = (projectId: string) => {
    router.push(`/projects/${projectId}`);
  };

  if (!currentOrganization) {
    return (
      <Container size='expand' className='projects__section page__container'>
        <CardHeader divider size='large' cardTitle='No organization selected' />
        <div style={{ padding: '2rem', textAlign: 'center' }}>
          Please select an organization to view projects.
        </div>
      </Container>
    );
  }
  if (!hasValidOrganizationId) {
    return (
      <Container size='expand' className='projects__section page__container'>
        <CardHeader divider size='large' cardTitle='Invalid organization id' />
        <div style={{ padding: '2rem', textAlign: 'center' }}>
          Please re-select an organization.
        </div>
      </Container>
    );
  }

  return (
    <Container size='expand' className='projects__section page__container'>
      <CardHeader
        divider
        size='large'
        cardTitle='Projects'
        style={{ alignItems: 'end' }}
        description='Manage translation projects, track progress, and coordinate with your team'
        endSlot={
          <Flex direction='column' gap='3' style={{ width: '100%' }}>
            <Flex
              style={{
                gap: 'var(--space-2)',
                width: '100%',
                alignItems: 'center',
              }}
            >
              <SegmentedControl
                items={[
                  { value: 'table', label: 'Table', icon: <IconTable /> },
                  { value: 'dashboard', label: 'Dashboard', icon: <IconLayoutGrid /> },
                ]}
                value={viewMode}
                onValueChange={(value) => handleViewModeChange(value as 'table' | 'dashboard')}
                size='medium'
              />
              <Button
                variant='outlined'
                size='small'
                onClick={toggleChartsCollapsed}
                startIcon={
                  chartsCollapsed ? <IconChevronDown size={16} /> : <IconChevronUp size={16} />
                }
                aria-label={chartsCollapsed ? 'Expand charts' : 'Collapse charts'}
              >
                {chartsCollapsed ? 'Show charts' : 'Hide charts'}
              </Button>
            </Flex>
          </Flex>
        }
      />

      {!chartsCollapsed && projects.length > 0 && (
        <div style={{ marginTop: 'var(--space-4)' }}>
          <BreakdownBar
            data={statusData}
            selectedItem={selectedStatus}
            onItemClick={handleStatusClick}
            title='Projects by Status'
            hasAnimated={chartsHasAnimated}
          />
          {timelineData.length > 0 && (
            <BreakdownBar
              data={timelineData}
              selectedItem={selectedTimeline}
              onItemClick={handleTimelineClick}
              title='Timeline Breakdown'
              hasAnimated={chartsHasAnimated}
            />
          )}
        </div>
      )}

      {projects.length > 0 && (selectedStatus || selectedTimeline) && (
        <div style={{ marginBottom: 'var(--space-3)' }}>
          <Text size='small' color='gray'>
            Filtered by charts: showing {selectedProjects.length} projects
          </Text>
        </div>
      )}

      <ProjectsDataGrid
        searchQuery=''
        statusFilter={statusFilter}
        priorityFilter={priorityFilter}
        onRowClick={handleProjectClick}
        organizationId={organizationIdNumber}
        loading={organizationsLoading}
        onDataChange={handleProjectsDataGridDataChange}
        onLoadingChange={handleProjectsDataGridLoadingChange}
        projectsOverride={selectedProjects}
        view={viewMode === 'table' ? 'table' : 'custom'}
        enableColumnVisibility={viewMode === 'table'}
        enableFiltering={true}
        customLoadingContent={viewMode === 'dashboard' ? <ProjectsCardsSkeleton /> : undefined}
        sortingDropdown={
          viewMode === 'dashboard'
            ? {
                enabled: true,
                allowDirection: true,
                options: [
                  { id: 'name', label: 'Project' },
                  { id: 'status', label: 'Status' },
                  { id: 'updatedAt', label: 'Modified' },
                  { id: 'targetDate', label: 'Target date' },
                  { id: 'filesCount', label: 'Files' },
                  { id: 'wordsCount', label: 'Words' },
                  { id: 'priority', label: 'Priority' },
                ],
              }
            : undefined
        }
        itemsContainerStyle={
          viewMode === 'dashboard'
            ? {
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                gap: '12px',
              }
            : undefined
        }
        renderItem={
          viewMode === 'dashboard'
            ? ({ row }) => <DashboardProjectCard project={row} onClick={handleProjectClick} />
            : undefined
        }
      />

      {projects.length === 0 && !organizationsLoading && !projectsLoading && <ProjectsEmptyState />}
    </Container>
  );
}
