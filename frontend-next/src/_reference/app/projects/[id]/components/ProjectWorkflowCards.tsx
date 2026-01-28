'use client';

import React, { useMemo } from 'react';
import {
  AssignmentTypeBadge,
  Badge,
  Card,
  CardContent,
  CardHeader,
  DataCell,
  Divider,
  Flex,
  Grid,
  LanguageChip,
  Text,
  VisuallyHidden,
} from '@/components/ui';
import { StatusChip } from '@/components/ui/StatusChip';
import type { Assignment } from '@/types/AppData';

interface Locale {
  id?: string;
  code?: string;
  value?: string;
  label?: string;
}

interface ProjectWorkflowCardsProps {
  assignments: Assignment[];
  nLocales: Locale[] | undefined;
  onAssignmentClick: (assignment: Assignment) => void;
}

// Get file name from inbound_file (new API response)
const getFileName = (assignment: Assignment): string | null => {
  return assignment.inbound_file?.file_name || null;
};

// Get file type from inbound_file (new API response)
const getFileType = (assignment: Assignment): string | null => {
  return assignment.inbound_file?.file_type || null;
};

const getFileExtension = (fileName: string): string | undefined => {
  const lastDot = fileName.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === fileName.length - 1) return undefined;
  return fileName.slice(lastDot + 1).toLowerCase();
};

export const ProjectWorkflowCards: React.FC<ProjectWorkflowCardsProps> = ({
  assignments,
  nLocales,
  onAssignmentClick,
}) => {
  // Group assignments by language for cards view
  const groupedByLanguage = useMemo(() => {
    return assignments.reduce(
      (groups, assignment) => {
        // Handle both string and object formats for target_locale
        const locale = assignment.target_locale
          ? typeof assignment.target_locale === 'string'
            ? assignment.target_locale
            : assignment.target_locale.code
          : 'unknown';
        if (!groups[locale]) {
          groups[locale] = [];
        }
        groups[locale].push(assignment);
        return groups;
      },
      {} as Record<string, Assignment[]>,
    );
  }, [assignments]);

  return (
    <Flex direction='column' gap='4'>
      {Object.entries(groupedByLanguage).map(([localeKey, localeAssignments]) => {
        // Get locale display name
        const localeDisplayName =
          nLocales?.find(
            (l: Locale) => l.id === localeKey || l.code === localeKey || l.value === localeKey,
          )?.label || localeKey;

        return (
          <Flex direction='column' gap='2' key={localeKey} mb='5'>
            <CardHeader
              divider
              align='center'
              startSlot={<LanguageChip size='small' localeCode={localeKey} />}
              cardTitle={
                <>
                  {' '}
                  {localeDisplayName}{' '}
                  <Badge ml='4' size='xsmall' variant='soft' color='default'>
                    {localeAssignments.length} assignment
                    {localeAssignments.length !== 1 ? 's' : ''}
                  </Badge>{' '}
                </>
              }
            />

            <Grid gap='4' className='project-workflow-cards__grid'>
              {localeAssignments.map((assignment) => {
                const fileName = getFileName(assignment);
                const isOverdue =
                  assignment.target_date &&
                  new Date(assignment.target_date) < new Date() &&
                  assignment.status !== 'closed' &&
                  assignment.status !== 'solved';

                const fileAttachment =
                  fileName && assignment.inbound_file
                    ? {
                        id: assignment.inbound_resid ?? undefined,
                        file_name: fileName,
                        size: assignment.inbound_file.file_size,
                        file_type: assignment.inbound_file.file_type,
                        extension: getFileExtension(fileName),
                      }
                    : fileName
                      ? {
                          file_name: fileName,
                          file_type: getFileType(assignment) || undefined,
                          extension: getFileExtension(fileName),
                        }
                      : null;

                return (
                  <Card
                    key={assignment.id}
                    variant='contained'
                    size='small'
                    color={isOverdue ? 'error' : 'secondary'}
                    disablePadding
                    className='project-workflow-cards__card'
                    onClick={() => onAssignmentClick(assignment)}
                  >
                    <Card
                      size='small'
                      variant='classic'
                      className='project-workflow-cards__card-inner'
                    >
                      <CardHeader
                        size='xsmall'
                        startSlot={
                          <DataCell
                            type='id'
                            value={assignment.id}
                            underlinedLink={true}
                            onClick={(e) => {
                              e.stopPropagation();
                              onAssignmentClick(assignment);
                            }}
                          />
                        }
                        endSlot={
                          <Flex
                            className='project-workflow-cards__header-right'
                            gap='2'
                            align='center'
                          >
                            {/* Type */}
                            <AssignmentTypeBadge
                              assignmentType={assignment.assignment_type}
                              size='small'
                            />

                            {/* Status */}
                            <StatusChip
                              entityType='assignment'
                              status={
                                assignment.custom_status ||
                                assignment.custom_status_label ||
                                assignment.status
                              }
                              label={
                                assignment.custom_status_label ||
                                assignment.custom_status ||
                                undefined
                              }
                              size='small'
                            />
                          </Flex>
                        }
                      />
                      <CardContent
                        style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}
                      >
                        <DataCell
                          noWrapper
                          type='fileName'
                          showIcon={false}
                          value={assignment.title || `Assignment ${assignment.id}`}
                          underlinedLink={true}
                          size='2xsmall'
                          onClick={(e) => {
                            e.stopPropagation();
                            onAssignmentClick(assignment);
                          }}
                          truncate={true}
                        />

                        {fileAttachment && (
                          <Flex mt='2' className='project-workflow-cards__file-badge'>
                            <DataCell
                              type='fileAttachments'
                              value={fileAttachment}
                              badgeSize='xsmall'
                              noWrapper
                            />
                          </Flex>
                        )}

                        <Flex flexGrow='1' />

                        <Divider my='3' />

                        {/* Assignee */}

                        <Flex justify='space-between'>
                          {assignment.resource_user ? (
                            <div className='project-workflow-cards__assignee'>
                              <DataCell
                                noWrapper
                                type='user'
                                user={{
                                  id: assignment.resource_user.id,
                                  name: assignment.resource_user.name,
                                  email: assignment.resource_user.email,
                                  photo_url: assignment.resource_user.photo_url,
                                }}
                                showEmail={false}
                                viewMode='compact'
                                disableHoverCard={true}
                                size='2xsmall'
                                iconSize='xsmall'
                              />
                            </div>
                          ) : (
                            <Text size='2xsmall' color='gray'>
                              No assignee
                            </Text>
                          )}
                        </Flex>

                        <VisuallyHidden>
                          {/* Keep file details compact inside header card */}
                          {fileName && (
                            <div className='project-workflow-cards__title-file'>
                              <DataCell
                                type='fileName'
                                filename={fileName}
                                mimeType={getFileType(assignment) || undefined}
                                showIcon={true}
                                truncate={true}
                                underlinedLink={true}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onAssignmentClick(assignment);
                                }}
                                size='2xsmall'
                                iconSize='2xsmall'
                              />
                            </div>
                          )}
                        </VisuallyHidden>
                      </CardContent>
                    </Card>

                    <CardContent className='project-workflow-cards__card-content'>
                      <Flex
                        className='project-workflow-cards__footer'
                        gap='3'
                        align='center'
                        justify='between'
                        wrap='wrap'
                      >
                        {assignment.updated_at && (
                          <DataCell
                            size='3xsmall'
                            type='datetime'
                            value={assignment.updated_at}
                            relative={true}
                            showIcon={true}
                          />
                        )}
                        {assignment.target_date ? (
                          <DataCell
                            type='targetDate'
                            size='3xsmall'
                            value={assignment.target_date}
                            relative={false}
                          />
                        ) : (
                          <span className='project-workflow-cards__no-due'>Due: —</span>
                        )}
                      </Flex>

                      {/* Keep legacy due text for now (hidden by layout). */}
                    </CardContent>
                  </Card>
                );
              })}
            </Grid>
          </Flex>
        );
      })}
    </Flex>
  );
};
