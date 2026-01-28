'use client';

import React from 'react';
import { Card, CardContent, CardHeader, Flex, MethodologyBadge } from '@/components/ui';
import { DataCell } from '@/components/ui/DataCell';
import { getMethodologyByValue } from '@/config/common';
import type { Project } from '@/types/AppData';
import { calculateTotalWordCount } from '@/utils/wordCountUtils';
import { IconArrowRight } from '@tabler/icons-react';

interface DashboardProjectCardProps {
  project: Project;
  onClick: (projectId: string) => void;
}

// Map legacy methodology values to new methodology values
const normalizeMethodology = (methodology: string | undefined): string => {
  if (!methodology) return 'methodology_basic';

  // Check if it's already a valid methodology value
  const validMethodology = getMethodologyByValue(methodology);
  if (validMethodology) return methodology;

  // Map legacy values
  const legacyMappings: Record<string, string> = {
    forward: 'methodology_basic',
    forward_translation: 'methodology_basic',
    forward_review: 'methodology_tier2',
  };

  return legacyMappings[methodology.toLowerCase()] || 'methodology_basic';
};

export const DashboardProjectCard: React.FC<DashboardProjectCardProps> = ({ project, onClick }) => {
  const projectId = project.id;
  const projectHref = projectId ? `/projects/${projectId}` : '#';
  const statusValue = project.statusLabel || project.customStatus?.label || project.status;
  const normalizedMethodology = normalizeMethodology(project.methodology);

  return (
    <Card variant='contained' disablePadding color='secondary' size='xsmall'>
      <Card variant='classic' size='small'>
        <CardHeader
          size='small'
          cardTitle={
            <DataCell
              type='project'
              value={project.name || 'Untitled Project'}
              href={projectHref}
              asLink='next'
              underlinedLink
              onClick={(e) => {
                e.stopPropagation();
                onClick(project.id);
              }}
            />
          }
          description={
            project.description ? (
              <DataCell type='text' value={project.description} size='2xsmall' />
            ) : undefined
          }
          endSlot={
            <>
              {/* Priority badge */}
              {project.priority && project.priority.toLowerCase() !== 'normal' ? (
                <DataCell type='priority' value={project.priority} size='small' />
              ) : null}

              {/* Status */}
              {statusValue && (
                <Flex gap='2' align='center'>
                  <DataCell
                    type='status'
                    value={statusValue}
                    entityType='project'
                    badgeSize='xsmall'
                  />
                </Flex>
              )}
            </>
          }
        />

        <CardContent
          style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}
        >
          {/* Methodology and Languages */}
          <Flex gap='2' align='center' wrap='wrap'>
            {/* Methodology badge */}
            <MethodologyBadge
              methodology={normalizedMethodology}
              size='xsmall'
              showTooltip={true}
            />

            {/* Languages with arrow */}
            {project.translate && project.translate.length > 0 && (
              <Flex gap='2' align='center' wrap='wrap'>
                <IconArrowRight
                  style={{
                    color: 'var(--gray-9)',
                  }}
                />

                <DataCell
                  type='languages'
                  value={project.translate}
                  maxVisible={3}
                  chipSize='xsmall'
                />
              </Flex>
            )}
          </Flex>

          {/* Files and word count */}
          {(project.filesCount > 0 || calculateTotalWordCount(project) > 0) && (
            <Flex gap='3' align='center'>
              {project.filesCount > 0 && (
                <DataCell type='filesCount' size='xsmall' value={project.filesCount} showIcon />
              )}
              {calculateTotalWordCount(project) > 0 && (
                <DataCell
                  type='wordsCount'
                  size='xsmall'
                  value={calculateTotalWordCount(project)}
                  showIcon
                />
              )}
            </Flex>
          )}
        </CardContent>
      </Card>
      <CardContent>
        {/* Dates */}
        <Flex gap='3' align='center' justify='space-between' wrap='wrap' mt='auto'>
          {(project.lastChange || project.updatedAt) && (
            <DataCell
              size='3xsmall'
              type='datetime'
              value={project.lastChange || project.updatedAt}
              relative={true}
              showIcon={true}
            />
          )}

          {project.targetDate && (
            <DataCell
              type='targetDate'
              size='3xsmall'
              value={project.targetDate}
              relative={false}
            />
          )}
        </Flex>
      </CardContent>
    </Card>
  );
};
