'use client';

import { useQueryClient } from '@tanstack/react-query';
import { IconCalendar, IconChartBar, IconUser } from '@tabler/icons-react';
import { type FC, type ReactNode, useEffect, useMemo, useState } from 'react';
import { getCustomerName } from './_utils';
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  DataCell,
  DataList,
  DataListItem,
  Flex,
  Grid,
  MethodologyBadge,
  ProjectAssignmentsTable,
  ScrollArea,
  StatusSelector,
  Text,
  Tooltip,
} from '@/components/ui';
import { useAccess } from '@/hooks';
import { toast } from '@/hooks/use-toast';
import { ACCESS_KEYS } from '@/permissions';
import {
  updateProjectStatusFn,
  type UpdateProjectStatusParams,
} from '@/services/mutationsFn/projectsMutationsFn';
import { getCustomStatusesFn } from '@/services/queriesFn/customStatusesFn';
import type { Assignment, CustomStatus, Project } from '@/types/AppData';
import { useApiMutation, useApiQuery } from '@/utils/reactQueryUtils';
import type { ChartStyles, StatusConfig } from '@/components/ui/StatusChip/config';

interface ProjectOverviewProps {
  project: Project | null;
  assignments: Assignment[];
  statusBreakdown: Array<{
    status: string;
    displayStatus: string;
    count: number;
    percentage: number;
    config: StatusConfig;
    chartStyles: ChartStyles;
    iconNode?: ReactNode;
    iconColor: string;
  }>;
  projectId: string;
  onHeaderClick: () => void;
  onAssignmentUpdate?: (assignments: Assignment[]) => void;
  onAssignmentClick?: (assignment: Assignment) => void;
}

interface AssignmentStatusSectionProps {
  statusBreakdown: Array<{
    status: string;
    displayStatus: string;
    count: number;
    percentage: number;
    config: StatusConfig;
    chartStyles: ChartStyles;
    iconNode?: ReactNode;
    iconColor: string;
  }>;
}

interface FilesToTranslateSectionProps {
  files: Array<{
    file_name: string;
    word_count?: number;
    methodology: string;
  }>;
  maxVisible?: number;
}

const FilesToTranslateSection: FC<FilesToTranslateSectionProps> = ({ files, maxVisible = 10 }) => {
  if (!files || files.length === 0) {
    return (
      <Text size='2xsmall' color='gray'>
        No files to translate
      </Text>
    );
  }

  const visibleFiles = files.slice(0, maxVisible);
  const remainingCount = files.length - maxVisible;

  return (
    <Flex direction='column' gap='4' style={{ width: '100%' }}>
      {visibleFiles.map((file, index) => {
        return (
          <Flex key={index} align='center' gap='2' wrap='wrap'>
            <Flex mr='auto'>
              <DataCell noWrapper type='fileName' compact value={file.file_name} />
            </Flex>

            {file.word_count && (
              <DataCell showTooltip showIcon type='wordsCount' value={file.word_count} />
            )}
            <MethodologyBadge methodology={file.methodology} size='xsmall' showTooltip={true} />
          </Flex>
        );
      })}
      {remainingCount > 0 && (
        <Text size='2xsmall' color='gray'>
          +{remainingCount} more files
        </Text>
      )}
    </Flex>
  );
};

const AssignmentStatusSection: React.FC<AssignmentStatusSectionProps> = ({ statusBreakdown }) => {
  if (statusBreakdown.length === 0) {
    return <div className='project-overview__no-assignments'>No assignments yet</div>;
  }

  return (
    <Flex
      direction='column'
      gap='2'
      className='project-overview__status-section'
      style={{ width: '100%' }}
    >
      <Flex className='project-overview__status-progress-bar'>
        {statusBreakdown.map((item) => (
          <div
            key={item.status}
            className='project-overview__status-progress-segment'
            style={{
              width: `${item.percentage}%`,
              backgroundColor: item.chartStyles.fill,
            }}
            title={`${item.config.label || item.displayStatus}: ${item.count} assignments (${item.percentage}%)`}
          />
        ))}
      </Flex>
      <Flex className='project-overview__status-breakdown'>
        {statusBreakdown.map((item) => {
          return (
            <Tooltip
              key={item.status}
              content={`${item.config.label || item.displayStatus}: ${item.count} assignments (${item.percentage}%)`}
            >
              <Badge
                size='xsmall'
                variant='ghost'
                startIcon={
                  item.iconNode ? (
                    <span
                      className='project-overview__status-item-icon'
                      style={{ color: item.iconColor, display: 'inline-flex' }}
                    >
                      {item.iconNode}
                    </span>
                  ) : undefined
                }
                className='project-overview__status-item'
              >
                <span className='project-overview__status-item-percentage'>{item.percentage}%</span>
              </Badge>
            </Tooltip>
          );
        })}
      </Flex>
    </Flex>
  );
};

export const ProjectOverview: FC<ProjectOverviewProps> = ({
  project,
  assignments,
  statusBreakdown,
  projectId,
  onHeaderClick,
  onAssignmentUpdate,
  onAssignmentClick,
}) => {
  const queryClient = useQueryClient();
  const { canManage } = useAccess(ACCESS_KEYS.PROJECTS);
  const [selectedCustomStatus, setSelectedCustomStatus] = useState<string>('');
  const [initialStatus, setInitialStatus] = useState<string>('');

  const { data: customStatuses = [], isLoading: isLoadingStatuses } = useApiQuery<CustomStatus[]>(
    ['custom-statuses', 'projects'],
    () => getCustomStatusesFn('projects'),
    {
      staleTime: 1000 * 60 * 60,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
    },
  );

  const updateStatusMutation = useApiMutation<void, Error, UpdateProjectStatusParams>(
    updateProjectStatusFn,
    {
      onSuccess: () => {
        toast.success({
          title: 'Status Updated',
          description: 'Project status has been updated successfully',
        });

        if (project) {
          const status = customStatuses.find(
            (s) => s.agent_label === selectedCustomStatus || s.name === selectedCustomStatus,
          );
          if (status) {
            if (!project.customStatus) {
              project.customStatus = { id: status.id, label: selectedCustomStatus };
            } else {
              project.customStatus.id = status.id;
              project.customStatus.label = selectedCustomStatus;
            }
          }
        }

        setInitialStatus(selectedCustomStatus);

        queryClient.invalidateQueries({ queryKey: ['projects'] });
        queryClient.invalidateQueries({ queryKey: ['project', projectId] });

        if (onAssignmentUpdate) {
          onAssignmentUpdate([]);
        }
      },
      onError: (error: Error) => {
        console.error('Error updating project status:', error);
        toast.error({
          title: 'Update Failed',
          description: 'Failed to update project status. Please try again.',
        });
      },
    },
  );

  useEffect(() => {
    if (customStatuses.length === 0 || isLoadingStatuses) return;

    const projectStatusName = project?.customStatus?.label || undefined;

    if (projectStatusName) {
      const matchingStatus = customStatuses.find(
        (s) => s.agent_label === projectStatusName || s.name === projectStatusName,
      );

      if (matchingStatus) {
        const statusLabel = matchingStatus.agent_label || matchingStatus.name;
        setSelectedCustomStatus(statusLabel);
        setInitialStatus(statusLabel);
      }
    } else if (customStatuses.length > 0) {
      const defaultStatus = customStatuses.find((s) => s.default === true);
      if (defaultStatus) {
        const statusLabel = defaultStatus.agent_label || defaultStatus.name;
        setSelectedCustomStatus(statusLabel);
        setInitialStatus(statusLabel);
      } else {
        const firstStatus = customStatuses[0];
        if (firstStatus) {
          const statusLabel = firstStatus.agent_label || firstStatus.name;
          setSelectedCustomStatus(statusLabel);
          setInitialStatus(statusLabel);
        }
      }
    }
  }, [project, customStatuses, isLoadingStatuses]);

  const isStatusChanged = useMemo(() => {
    if (!selectedCustomStatus || !initialStatus) return false;
    return initialStatus !== selectedCustomStatus;
  }, [initialStatus, selectedCustomStatus]);

  const isProjectLocked = useMemo(() => {
    const status = (initialStatus || '').trim().toLowerCase();
    return status === 'awarded' || status === 'cancelled';
  }, [initialStatus]);

  const handleUpdateStatus = () => {
    if (isProjectLocked) {
      toast.warning({
        title: 'Update Rejected',
        description: 'Cannot update status of an awarded or cancelled project.',
      });
      return;
    }
    if (!selectedCustomStatus || !projectId) return;

    const status = customStatuses.find(
      (s) => s.agent_label === selectedCustomStatus || s.name === selectedCustomStatus,
    );
    if (!status) return;

    updateStatusMutation.mutate({
      projectId,
      customStatusId: status.id,
    });
  };

  if (!project) return null;

  const customerName = getCustomerName(project);

  return (
    <>
      <Grid gap='4' className='project-overview__overview-grid'>
        <ScrollArea>
          <Card
            size='small'
            variant='contained'
            color='secondary'
            className='project-overview__card'
          >
            <CardHeader size='small' align='center' cardTitle='Project Overview' />
            <ScrollArea>
              <CardContent style={{ padding: 2 }}>
                <DataList
                  style={{
                    width: '100%',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 'var(--space-5) var(--space-3)',
                  }}
                  size='medium'
                  orientation='vertical'
                >
                  <DataListItem
                    style={{ gridColumn: '1 / -1' }}
                    label='Project Status'
                    value={
                      <StatusSelector
                        customStatuses={customStatuses}
                        selectedStatus={selectedCustomStatus}
                        onStatusChange={setSelectedCustomStatus}
                        disabled={!canManage || isProjectLocked}
                        showSaveButton={isStatusChanged}
                        isStatusChanged={isStatusChanged}
                        isUpdating={updateStatusMutation.isPending}
                        onSave={handleUpdateStatus}
                        entityType='project'
                      />
                    }
                  />
                  <DataListItem
                    style={{ gridColumn: '1 / -1' }}
                    label='Assignment Status'
                    icon={<IconChartBar />}
                    value={<AssignmentStatusSection statusBreakdown={statusBreakdown} />}
                  />
                  <DataListItem
                    label='Created'
                    icon={<IconCalendar />}
                    value={<DataCell type='datetime' value={project.createdAt} noWrapper />}
                  />
                  <DataListItem
                    label='Last Modified'
                    icon={<IconCalendar />}
                    value={
                      <DataCell
                        type='datetime'
                        value={project.updatedAt || project.lastChange}
                        noWrapper
                      />
                    }
                  />
                  {project.targetDate && (
                    <DataListItem
                      label='Target Date'
                      icon={<IconCalendar />}
                      value={
                        <DataCell
                          type='targetDate'
                          showIcon={false}
                          value={project.targetDate}
                          noWrapper
                        />
                      }
                    />
                  )}
                  {customerName && (
                    <DataListItem
                      label='Customer'
                      icon={<IconUser />}
                      value={<DataCell type='project' value={customerName} noWrapper />}
                    />
                  )}
                  <DataListItem
                    style={{ gridColumn: '1 / -1' }}
                    label='Languages'
                    value={
                      <DataCell
                        type='languages'
                        value={project.translate}
                        maxVisible={10}
                        noWrapper
                      />
                    }
                  />
                  <DataListItem
                    style={{ gridColumn: '1 / -1' }}
                    label={`Files to Translate (${project.parameters?.files_to_translate?.length || '0'})`}
                    value={
                      <FilesToTranslateSection
                        files={project.parameters?.files_to_translate || []}
                        maxVisible={10}
                      />
                    }
                  />
                </DataList>
              </CardContent>
            </ScrollArea>
          </Card>
        </ScrollArea>

        <ProjectAssignmentsTable
          projectId={projectId}
          assignments={assignments}
          communications={null}
          loading={false}
          error={null}
          onAssignmentsUpdate={onAssignmentUpdate}
          onHeaderClick={onHeaderClick}
          onAssignmentClick={onAssignmentClick}
        />
      </Grid>
    </>
  );
};
