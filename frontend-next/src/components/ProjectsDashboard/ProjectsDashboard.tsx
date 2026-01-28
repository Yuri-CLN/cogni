'use client';

import { IconChartBar } from '@tabler/icons-react';
import React from 'react';
import { BreakdownBar } from './BreakdownBar';
import { ProjectsList } from './ProjectsList';
import { useProjectsDashboard } from './hooks/useProjectsDashboard';
import { EmptyContent } from '@/components/ui';
import type { Project } from '@/types/AppData';

interface ProjectsDashboardProps {
  projects: Project[];
}

export const ProjectsDashboard: React.FC<ProjectsDashboardProps> = ({ projects }) => {
  const {
    statusData,
    timelineData,
    selectedProjects,
    selectedStatus,
    selectedTimeline,
    hasAnimated,
    handleStatusClick,
    handleTimelineClick,
    handleProjectCardClick,
  } = useProjectsDashboard(projects);

  if (projects.length === 0) {
    return (
      <EmptyContent
        icon={<IconChartBar />}
        title='No data to display'
        description='No projects available for chart visualization.'
        size='medium'
      />
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0px',
        height: 'auto',
        overflow: 'visible',
      }}
    >
      {/* Status Breakdown Bar */}
      <BreakdownBar
        data={statusData}
        selectedItem={selectedStatus}
        onItemClick={handleStatusClick}
        title='Projects by Status'
        hasAnimated={hasAnimated}
      />

      {/* Timeline Breakdown Bar - always show */}
      {timelineData.length > 0 && (
        <BreakdownBar
          data={timelineData}
          selectedItem={selectedTimeline}
          onItemClick={handleTimelineClick}
          title='Timeline Breakdown'
          hasAnimated={hasAnimated}
        />
      )}

      {/* Projects List */}
      <ProjectsList
        projects={projects}
        selectedProjects={selectedProjects}
        selectedStatus={selectedStatus}
        selectedTimeline={selectedTimeline}
        timelineData={timelineData}
        onProjectClick={handleProjectCardClick}
      />
    </div>
  );
};

export default ProjectsDashboard;
