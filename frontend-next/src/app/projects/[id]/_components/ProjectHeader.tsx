'use client';

import { IconArrowLeft, IconSettings, IconTools, IconUsers } from '@tabler/icons-react';
import React, { type FC } from 'react';
import type { Project } from '@/types/projects';
import { Button, CardHeader, DataCell, DataList, Flex, SegmentedControl, StatusChip } from '@/components/ui';

interface ProjectHeaderProps {
  project: Project;
  onBack: () => void;
  currentSection: 'overview' | 'setup' | 'participants';
  onSectionChange: (section: 'overview' | 'setup' | 'participants') => void;
}

export const ProjectHeader: FC<ProjectHeaderProps> = ({ project, onBack, currentSection, onSectionChange }) => {
  const descriptionItems = [];

  // Add language
  if (project.targetLanguageLabel) {
    descriptionItems.push(
      <DataCell key='language' noWrapper type='languages' value={[project.targetLanguageLabel]} />
    );
  }

  // Add sponsor if available
  if (project.sponsor) {
    descriptionItems.push(
      <DataCell key='sponsor' noWrapper type='text' value={project.sponsor} />
    );
  }

  // Add target date if available
  if (project.targetDate) {
    descriptionItems.push(
      <DataCell key='targetDate' noWrapper type='targetDate' value={project.targetDate} />
    );
  }

  return (
    <CardHeader
      divider
      className='project-detail__header'
      style={{ alignItems: 'flex-end' }}
      tagline={
        <Button
          startIcon={<IconArrowLeft />}
          variant='ghost'
          onClick={onBack}
          mb='2'
          size='xsmall'
          className='project-detail__back-button'
        >
          Back to Projects
        </Button>
      }
      cardTitle={project.name}
      description={
        descriptionItems.length > 0 ? (
          <Flex align='center' gap='3' wrap='wrap' className='project-detail__header-description'>
            {descriptionItems}
          </Flex>
        ) : undefined
      }
      endSlot={
        <Flex align='center' gap='3' className='project-detail__header-end-slot'>
          <StatusChip status={project.status} />
          <DataList
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}
            orientation='vertical'
            items={[
              {
                label: 'Created',
                value: <DataCell noWrapper type='datetime' value={project.createdAt} />,
              },
              {
                label: 'Updated',
                value: <DataCell noWrapper type='datetime' value={project.updatedAt} />,
              },
            ]}
          />
          <SegmentedControl
            items={[
              { value: 'overview', label: 'Overview', icon: <IconSettings size={14} /> },
              { value: 'setup', label: 'Setup', icon: <IconTools size={14} /> },
              { value: 'participants', label: 'Participants', icon: <IconUsers size={14} /> },
            ]}
            value={currentSection}
            onValueChange={(value) => onSectionChange(value as 'overview' | 'setup' | 'participants')}
            size='medium'
            className='project-detail__section-control'
          />
        </Flex>
      }
    />
  );
};
