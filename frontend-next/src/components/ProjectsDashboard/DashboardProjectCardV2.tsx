'use client';

import Link from 'next/link';
import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  DataCell,
  DataList,
  MethodologyBadge,
  ProjectPriorityBadge,
} from '@/components/ui';
import type { Project } from '@/types/AppData';
import { calculateTotalWordCount } from '@/utils/wordCountUtils';

interface DashboardProjectCardV2Props {
  project: Project;
  onClick: (projectId: string) => void;
}

export const DashboardProjectCardV2: React.FC<DashboardProjectCardV2Props> = ({
  project,
  onClick,
}) => {
  const wordCount = calculateTotalWordCount(project);
  const filesCount = project.filesCount || 0;

  // Prepare DataList items
  const dataListItems = [];

  // Methodology
  if (project.methodology) {
    dataListItems.push({
      label: 'Methodology:',
      value: <MethodologyBadge methodology={project.methodology} size='small' />,
    });
  }

  // Languages
  if (project.translate && project.translate.length > 0) {
    dataListItems.push({
      label: 'Languages:',
      value: (
        <DataCell
          noWrapper
          type='languages'
          value={project.translate}
          maxVisible={2}
          chipSize='xsmall'
        />
      ),
    });
  }

  // Files and Words
  if (filesCount > 0 || wordCount > 0) {
    dataListItems.push({
      label: 'Files:',
      value: (
        <DataCell
          noWrapper
          type='filesWords'
          value={{
            fileCount: filesCount,
            wordCount: wordCount,
          }}
        />
      ),
    });
  }

  // Target Date
  if (project.targetDate) {
    dataListItems.push({
      label: 'Target:',
      value: <DataCell noWrapper type='targetDate' value={project.targetDate} />,
    });
  }

  // Last Updated
  if (project.lastChange || project.updatedAt) {
    dataListItems.push({
      label: 'Updated:',
      value: (
        <DataCell
          noWrapper
          type='datetime'
          value={project.lastChange || project.updatedAt}
          relative={true}
        />
      ),
    });
  }

  // Priority badge for endSlot
  const priorityBadge =
    project.priority && project.priority.toLowerCase() !== 'normal' ? (
      <ProjectPriorityBadge priority={project.priority} size='small' />
    ) : undefined;

  return (
    <Link href={`/projects/${project.id}`} onClick={() => onClick(project.id)}>
      <Card
        variant='surface'
        size='small'
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-2)',
        }}
      >
        <CardHeader
          size='small'
          style={{ paddingBottom: 0, flexGrow: 0 }}
          cardTitle={project.name || 'Untitled Project'}
          description={project.description}
          endSlot={priorityBadge}
        />
        {dataListItems.length > 0 && (
          <CardContent
            style={{
              justifySelf: 'flex-end',
              marginTop: 'auto !important',
            }}
          >
            <DataList
              mt='4'
              style={{
                display: 'grid',
                minWidth: 0,
                justifySelf: 'flex-end',
                '--label-min-width': 'auto',
              }}
              size='small'
              orientation='horizontal'
              items={dataListItems}
            />
          </CardContent>
        )}
      </Card>
    </Link>
  );
};
