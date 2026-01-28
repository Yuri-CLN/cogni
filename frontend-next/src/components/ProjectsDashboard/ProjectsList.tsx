'use client';

import { IconChartBar } from '@tabler/icons-react';
import React from 'react';
import type { ChartDataItem } from './BreakdownBar';
import { DashboardProjectCard } from './DashboardProjectCard';
import type { Project } from '@/types/AppData';
import { getStatusConfig } from '@/components/ui/StatusChip/config';
import { Grid } from '@/components/ui';

interface ProjectsListProps {
  projects: Project[];
  selectedProjects: Project[];
  selectedStatus: string | null;
  selectedTimeline: string | null;
  timelineData: ChartDataItem[];
  onProjectClick: (projectId: string) => void;
}

export const ProjectsList: React.FC<ProjectsListProps> = ({
  projects,
  selectedProjects,
  selectedStatus,
  selectedTimeline,
  timelineData,
  onProjectClick,
}) => {
  return (
    <div style={{ marginTop: '32px' }}>
      <div
        style={{
          marginBottom: '16px',
          fontSize: '1.125rem',
          fontWeight: 600,
          color: 'var(--gray-12)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        {selectedStatus ? (
          <>
            {getStatusConfig(selectedStatus, 'project').label} Projects
            {selectedTimeline && (
              <>
                {' → '}
                {timelineData.find((item) => item.key === selectedTimeline)?.label}
              </>
            )}
            <span
              style={{
                fontSize: '0.875rem',
                color: 'var(--gray-10)',
                fontWeight: 400,
              }}
            >
              ({selectedProjects.length})
            </span>
          </>
        ) : (
          <>
            All Projects
            <span
              style={{
                fontSize: '0.875rem',
                color: 'var(--gray-10)',
                fontWeight: 400,
              }}
            >
              ({projects.length})
            </span>
          </>
        )}
      </div>

      {/* Projects List */}
      {selectedStatus || !selectedStatus ? (
        selectedProjects.length > 0 ? (
          <Grid
            gap='4'
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              animation: 'fadeInCards 0.4s ease-out',
            }}
          >
            {selectedProjects.map((project) => (
              <DashboardProjectCard key={project.id} project={project} onClick={onProjectClick} />
            ))}
          </Grid>
        ) : (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '48px',
              color: 'var(--gray-10)',
              fontSize: '0.875rem',
              animation: 'fadeIn 0.4s ease-out',
            }}
          >
            No projects found for the selected filters
          </div>
        )
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '48px',
            color: 'var(--gray-10)',
            fontSize: '0.875rem',
            gap: '8px',
            animation: 'fadeIn 0.4s ease-out',
          }}
        >
          <IconChartBar size={48} style={{ color: 'var(--gray-7)' }} />
          <div>Click on a segment or label to view projects</div>
        </div>
      )}

      {/* CSS Animations for Cards */}
      <style jsx>{`
        @keyframes fadeInCards {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes fadeInCard {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};
