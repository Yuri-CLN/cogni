'use client';

import React, { Suspense } from 'react';
import { Card, EmptyContent, Spinner } from '@/components/ui';
import type { Assignment } from '@/types/AppData';

// Lazy load WorkflowDiagram
const WorkflowDiagram = React.lazy(() =>
  import('@/components/Shared').then((module) => ({
    default: module.default,
  })),
);

interface ProjectWorkflowDiagramProps {
  assignments: Assignment[];
  onAssignmentUpdate?: (updatedAssignment: Assignment) => void;
}

export const ProjectWorkflowDiagram: React.FC<ProjectWorkflowDiagramProps> = ({
  assignments,
  onAssignmentUpdate,
}) => {
  return (
    <Card
      variant='contained'
      color='secondary'
      disablePadding
      size='small'
      style={{
        height: 'calc(100vh - 300px)',
        minHeight: '500px',
        flexGrow: '1',
      }}
    >
      <Suspense
        fallback={
          <EmptyContent
            withIconBox
            icon={<Spinner size='2' />}
            size='medium'
            title='Loading workflow diagram...'
          />
        }
      >
        <WorkflowDiagram assignments={assignments} onAssignmentUpdate={onAssignmentUpdate} />
      </Suspense>
    </Card>
  );
};
