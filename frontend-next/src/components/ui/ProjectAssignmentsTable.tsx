'use client';

import {
  IconAlertTriangle,
  IconArrowDown,
  IconArrowsUpDown,
  IconArrowUp,
  IconInbox,
} from '@tabler/icons-react';
import React, { useCallback, useMemo, useState } from 'react';
import { AssignmentDetailsModal } from '@/components/Features';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  DataCell,
  EmptyContent,
  Flex,
  Grid,
  Spinner,
  StatusChip,
  Text,
} from '@/components/ui';
import type { Assignment, GroupedCommunications, User } from '@/types/AppData';

function toDataCellUser(user: User | undefined):
  | {
      id: string | number;
      first_name?: string;
      last_name?: string;
      name?: string;
      email?: string;
      avatar?: string;
      photo_url?: string;
    }
  | undefined {
  if (!user) return undefined;
  return {
    id: user.id,
    first_name: user.first_name ?? undefined,
    last_name: user.last_name ?? undefined,
    name: user.name ?? undefined,
    email: user.email ?? undefined,
    photo_url: user.photo_url ?? undefined,
  };
}

interface ProjectAssignmentsTableProps {
  projectId: string;
  variant?: 'default' | 'compact';
  assignments?: Assignment[];
  communications?: GroupedCommunications | null;
  loading?: boolean;
  error?: string | null;
  onAssignmentsUpdate?: (assignments: Assignment[]) => void;
  onHeaderClick?: () => void;
  onAssignmentClick?: (assignment: Assignment) => void;
}

// Get file name from inbound_file (new API response)
const getFileName = (assignment: Assignment): string | null => {
  return assignment.inbound_file?.file_name || null;
};

// Get file type from inbound_file (new API response)
const getFileType = (assignment: Assignment): string | null => {
  return assignment.inbound_file?.file_type || null;
};

// Memoized assignment row component for compact view
const CompactAssignmentRow = React.memo(
  ({
    assignment,
    onAssignmentClick,
  }: {
    assignment: Assignment;
    onAssignmentClick: (assignment: Assignment) => void;
  }) => {
    const fileName = useMemo(() => getFileName(assignment), [assignment]);
    const fileType = useMemo(() => getFileType(assignment), [assignment]);

    const handleClick = useCallback(() => {
      onAssignmentClick(assignment);
    }, [assignment, onAssignmentClick]);

    return (
      <div className='project-assignments-table--compact__table-row' onClick={handleClick}>
        {/* Description and Type & Language */}
        <Flex direction='column' gap='1'>
          <DataCell
            type='fileName'
            filename={fileName || undefined}
            mimeType={fileType || undefined}
            showIcon={true}
            truncate={true}
            size='2xsmall'
          />
          <DataCell type='typeAndLanguage' assignment={assignment} />
        </Flex>

        {/* Target Date */}
        <DataCell type='targetDate' value={assignment.target_date || null} size='2xsmall' />

        {/* Resource */}
        <Flex align='center' justify='center'>
          <DataCell
            type='user'
            user={toDataCellUser(assignment.resource_user)}
            avatarOnly={true}
            disableHoverCard={false}
          />
        </Flex>

        {/* Updated */}
        <DataCell
          type='datetime'
          value={assignment.updated_at || null}
          relative={true}
          size='2xsmall'
        />

        {/* Status */}
        <Flex align='center' justify='center'>
          <StatusChip
            entityType='assignment'
            status={
              assignment.custom_status || assignment.custom_status_label || assignment.status || ''
            }
            size='small'
          />
        </Flex>
      </div>
    );
  },
);

CompactAssignmentRow.displayName = 'CompactAssignmentRow';

// Memoized assignment card component for default view
const AssignmentCard = React.memo(
  ({
    assignment,
    onAssignmentClick,
  }: {
    assignment: Assignment;
    onAssignmentClick: (assignment: Assignment) => void;
  }) => {
    const fileName = useMemo(() => getFileName(assignment), [assignment]);
    const fileType = useMemo(() => getFileType(assignment), [assignment]);

    const handleClick = useCallback(() => {
      onAssignmentClick(assignment);
    }, [assignment, onAssignmentClick]);

    return (
      <Card
        variant='contained'
        color='secondary'
        size='small'
        className='project-assignments-table__card'
      >
        {/* First row: Assignment Title (clickable), Resource + Status (right) */}
        <Grid columns='1fr auto' gap='3' className='project-assignments-table__card-row'>
          {/* Assignment Title - clickable */}
          <Flex direction='column' gap='1' style={{ minWidth: 0 }}>
            {assignment.title && (
              <DataCell
                type='project'
                truncate
                value={assignment.title}
                style={{ cursor: 'pointer' }}
                onClick={handleClick}
                className='project-assignments-table__card-title'
              />
            )}
          </Flex>

          {/* Resource + Status */}
          <Flex gap='2' align='center'>
            <DataCell
              iconSize='2xsmall'
              type='user'
              compact
              size='2xsmall'
              user={toDataCellUser(assignment.resource_user)}
              avatarOnly={true}
              disableHoverCard={false}
            />
            <StatusChip
              entityType='assignment'
              status={
                assignment.custom_status ||
                assignment.custom_status_label ||
                assignment.status ||
                ''
              }
              size='small'
            />
          </Flex>
        </Grid>

        {/* Second row: Type & Language (left), Target Date (right) */}
        <Grid columns='auto 1fr auto' gap='3' className='project-assignments-table__card-row'>
          {/* File Name */}
          <Flex minWidth='200px'>
            <DataCell
              type='fileName'
              compact
              filename={fileName || undefined}
              mimeType={fileType || undefined}
              showIcon={true}
              truncate={true}
              size='2xsmall'
            />
          </Flex>
          {/* Type & Language */}
          <DataCell type='typeAndLanguage' assignment={assignment} />

          {/* Target Date */}
          <DataCell type='targetDate' value={assignment.target_date || null} showIcon={true} />
        </Grid>
      </Card>
    );
  },
);

AssignmentCard.displayName = 'AssignmentCard';

export const ProjectAssignmentsTable: React.FC<ProjectAssignmentsTableProps> = React.memo(
  ({
    projectId,
    variant = 'default',
    assignments: propAssignments,
    communications: _propCommunications, // eslint-disable-line @typescript-eslint/no-unused-vars
    loading: propLoading,
    error: propError,
    onAssignmentsUpdate,
    onHeaderClick,
    onAssignmentClick,
  }) => {
    // Use props if provided, otherwise show empty state
    const finalAssignments = useMemo(() => propAssignments || [], [propAssignments]);
    const finalLoading = propLoading !== undefined ? propLoading : false;
    const finalError = propError || null;

    // Modal state
    const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
    const [showAssignmentModal, setShowAssignmentModal] = useState(false);

    // Sorting state
    const [sortColumn, setSortColumn] = useState<string | null>(null);
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc' | null>(null);

    // Memoized assignment click handler
    const handleAssignmentClick = useCallback(
      (assignment: Assignment) => {
        if (onAssignmentClick) {
          onAssignmentClick(assignment);
        } else {
          setSelectedAssignment(assignment);
          setShowAssignmentModal(true);
        }
      },
      [onAssignmentClick],
    );

    // Memoized assignment update handler
    const handleAssignmentUpdate = useCallback(
      async (updatedAssignment: Assignment) => {
        // Update the local assignments immediately for instant UI feedback
        if (propAssignments && onAssignmentsUpdate) {
          const updatedAssignments = propAssignments.map((assignment) =>
            assignment.id === updatedAssignment.id ? updatedAssignment : assignment,
          );
          onAssignmentsUpdate(updatedAssignments);
        }

        // Also update the assignments cache for consistency
        try {
          // Update the assignment in the assignments service cache
          const { updateAssignmentInCache } = await import('@/services/assignments.service');
          await updateAssignmentInCache(projectId, updatedAssignment);
        } catch (error) {
          console.error('Failed to update assignment in cache:', error);
        }
      },
      [propAssignments, onAssignmentsUpdate, projectId],
    );

    // Memoized close modal handler
    const handleCloseModal = useCallback(() => {
      setShowAssignmentModal(false);
    }, []);

    // Sorting handler
    const handleSort = useCallback(
      (column: string) => {
        if (sortColumn === column) {
          if (sortDirection === 'asc') {
            setSortDirection('desc');
          } else if (sortDirection === 'desc') {
            setSortColumn(null);
            setSortDirection(null);
          } else {
            setSortDirection('asc');
          }
        } else {
          setSortColumn(column);
          setSortDirection('asc');
        }
      },
      [sortColumn, sortDirection],
    );

    // Sorted assignments
    const sortedAssignments = useMemo(() => {
      if (!sortColumn || !sortDirection) {
        return finalAssignments;
      }

      const sorted = [...finalAssignments].sort((a, b) => {
        let aValue: string | number;
        let bValue: string | number;

        switch (sortColumn) {
          case 'description':
            aValue = getFileName(a) || '';
            bValue = getFileName(b) || '';
            break;
          case 'targetDate':
            aValue = a.target_date ? new Date(a.target_date).getTime() : 0;
            bValue = b.target_date ? new Date(b.target_date).getTime() : 0;
            break;
          case 'resource':
            aValue = a.resource_user?.name || a.resource || '';
            bValue = b.resource_user?.name || b.resource || '';
            break;
          case 'updated':
            aValue = a.updated_at ? new Date(a.updated_at).getTime() : 0;
            bValue = b.updated_at ? new Date(b.updated_at).getTime() : 0;
            break;
          case 'status':
            aValue = a.custom_status || a.custom_status_label || a.status || '';
            bValue = b.custom_status || b.custom_status_label || b.status || '';
            break;
          default:
            return 0;
        }

        if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });

      return sorted;
    }, [finalAssignments, sortColumn, sortDirection]);

    // Memoized displayed assignments (for default view, limit to 5)
    const displayedAssignments = useMemo(() => {
      const assignmentsToDisplay = variant === 'compact' ? sortedAssignments : finalAssignments;
      return variant === 'default' ? assignmentsToDisplay.slice(0, 5) : assignmentsToDisplay;
    }, [variant, sortedAssignments, finalAssignments]);

    // Memoized remaining count
    const remainingCount = useMemo(() => {
      return variant === 'default' && finalAssignments.length > 5 ? finalAssignments.length - 5 : 0;
    }, [variant, finalAssignments.length]);

    // Loading state
    if (finalLoading) {
      return (
        <Card size='small'>
          <EmptyContent
            size='small'
            withIconBox
            icon={<Spinner size='1' />}
            title=' Loading assignments...'
            description='Please wait while we load the assignments.'
          />
        </Card>
      );
    }

    // Error state
    if (finalError) {
      return (
        <Card size='small'>
          <EmptyContent
            size='small'
            state='error'
            withIconBox
            icon={<IconAlertTriangle />}
            title='No assignments found'
            description={
              <>
                Try refreshing the page. <br /> Error: {finalError}
              </>
            }
          />
        </Card>
      );
    }

    // Empty state
    if (finalAssignments.length === 0) {
      return (
        <Card size='small'>
          <EmptyContent
            size='small'
            withIconBox
            icon={<IconInbox />}
            title='No assignments found'
          />
        </Card>
      );
    }

    return (
      <Card
        size='small'
        className={`project-assignments-table ${
          variant === 'compact' ? 'project-assignments-table--compact' : ''
        }`}
      >
        {variant !== 'compact' && (
          <CardHeader
            size='small'
            cardTitle={
              <>
                Assignments{' '}
                <Badge size='xsmall' ml='4' variant='outlined'>
                  {finalAssignments.length}
                </Badge>
              </>
            }
          />
        )}

        {variant === 'compact' ? (
          /* Compact Table Layout */
          <Flex direction='column' gap='1' className='project-assignments-table--compact__table'>
            {/* Table Header */}
            <div className='project-assignments-table--compact__table-header'>
              <Flex
                align='center'
                gap='1'
                className='project-assignments-table--compact__table-header-cell'
                onClick={() => handleSort('description')}
                onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSort('description');
                  }
                }}
                role='button'
                tabIndex={0}
              >
                <Text size='1' weight='medium'>
                  Description
                </Text>
                {sortColumn === 'description' &&
                  (sortDirection === 'asc' ? (
                    <IconArrowUp size={12} />
                  ) : (
                    <IconArrowDown size={12} />
                  ))}
                {sortColumn !== 'description' && (
                  <IconArrowsUpDown size={12} style={{ opacity: 0.5 }} />
                )}
              </Flex>
              <Text size='1' weight='medium'>
                Type & Language
              </Text>
              <Flex
                align='center'
                gap='1'
                className='project-assignments-table--compact__table-header-cell'
                onClick={() => handleSort('targetDate')}
                onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSort('targetDate');
                  }
                }}
                role='button'
                tabIndex={0}
              >
                <Text size='1' weight='medium'>
                  Target Date
                </Text>
                {sortColumn === 'targetDate' &&
                  (sortDirection === 'asc' ? (
                    <IconArrowUp size={12} />
                  ) : (
                    <IconArrowDown size={12} />
                  ))}
                {sortColumn !== 'targetDate' && (
                  <IconArrowsUpDown size={12} style={{ opacity: 0.5 }} />
                )}
              </Flex>
              <Flex
                align='center'
                gap='1'
                className='project-assignments-table--compact__table-header-cell'
                onClick={() => handleSort('resource')}
                onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSort('resource');
                  }
                }}
                role='button'
                tabIndex={0}
              >
                <Text size='1' weight='medium'>
                  Resource
                </Text>
                {sortColumn === 'resource' &&
                  (sortDirection === 'asc' ? (
                    <IconArrowUp size={12} />
                  ) : (
                    <IconArrowDown size={12} />
                  ))}
                {sortColumn !== 'resource' && (
                  <IconArrowsUpDown size={12} style={{ opacity: 0.5 }} />
                )}
              </Flex>
              <Flex
                align='center'
                gap='1'
                className='project-assignments-table--compact__table-header-cell'
                onClick={() => handleSort('updated')}
                onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSort('updated');
                  }
                }}
                role='button'
                tabIndex={0}
              >
                <Text size='1' weight='medium'>
                  Updated
                </Text>
                {sortColumn === 'updated' &&
                  (sortDirection === 'asc' ? (
                    <IconArrowUp size={12} />
                  ) : (
                    <IconArrowDown size={12} />
                  ))}
                {sortColumn !== 'updated' && (
                  <IconArrowsUpDown size={12} style={{ opacity: 0.5 }} />
                )}
              </Flex>
              <Flex
                align='center'
                gap='1'
                className='project-assignments-table--compact__table-header-cell'
                onClick={() => handleSort('status')}
                onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSort('status');
                  }
                }}
                role='button'
                tabIndex={0}
              >
                <Text size='1' weight='medium'>
                  Status
                </Text>
                {sortColumn === 'status' &&
                  (sortDirection === 'asc' ? (
                    <IconArrowUp size={12} />
                  ) : (
                    <IconArrowDown size={12} />
                  ))}
                {sortColumn !== 'status' && <IconArrowsUpDown size={12} style={{ opacity: 0.5 }} />}
              </Flex>
            </div>

            {/* Table Rows */}
            {sortedAssignments.map((assignment) => (
              <CompactAssignmentRow
                key={assignment.id}
                assignment={assignment}
                onAssignmentClick={handleAssignmentClick}
              />
            ))}
          </Flex>
        ) : (
          /* Default Grid Layout */
          <Grid columns='1fr' gap='3' className='project-assignments-table__card-grid'>
            {displayedAssignments.map((assignment) => (
              <AssignmentCard
                key={assignment.id}
                assignment={assignment}
                onAssignmentClick={handleAssignmentClick}
              />
            ))}
            {remainingCount > 0 && (
              <Button onClick={onHeaderClick}>+{remainingCount} more assignments</Button>
            )}
          </Grid>
        )}

        {selectedAssignment && (
          <AssignmentDetailsModal
            isOpen={showAssignmentModal}
            assignment={selectedAssignment}
            onClose={handleCloseModal}
            onAssignmentUpdate={(updatedAssignment) => {
              void handleAssignmentUpdate(updatedAssignment);
            }}
          />
        )}
      </Card>
    );
  },
);

ProjectAssignmentsTable.displayName = 'ProjectAssignmentsTable';
