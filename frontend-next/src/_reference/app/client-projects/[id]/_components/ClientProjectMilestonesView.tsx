'use client';

import { IconCalendarX, IconFlag } from '@tabler/icons-react';
import React, { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  DataCell,
  EmptyContent,
  Flex,
  Loader,
  RadioCardsItem,
  RadioCardsRoot,
  ScrollArea,
  Text,
} from '@/components/ui';
import { API_ENDPOINTS, buildApiUrl } from '@/config/api';
import { api } from '@/lib/api';
import type { Project as AppDataProject } from '@/types/AppData';
import type { TMilestoneGroup } from '@/types/bidTypes';

// Use Project type from AppData, but allow id to be string or number
type Project = Omit<AppDataProject, 'id'> & {
  id: string | number;
  // Additional fields that might be present
  title?: string;
  target_languages?: string[];
  custom_status?: string | { label?: string; id?: number };
  target_date?: string;
  created_at?: string;
  updated_at?: string;
  custom_status_id?: number | string;
};

interface Milestone {
  id: number;
  milestone_id?: string | number; // Original milestone ID from timeline (for grouping)
  task_id?: number; // Zendesk ticket ID (numeric) - use this for API calls
  subject?: string;
  name: string;
  target_date?: string;
  due_date: string;
  status: string;
  milestone_status?: string; // 'drafted' or 'created'
  custom_status_id?: number | string;
  custom_status_label?: string;
  updated_at?: string;
  parameters?: {
    languages?: string[];
    files?: number[];
    linked_assignments?: number[];
  };
}

interface MilestonesApiResponse {
  milestones?: Milestone[];
  milestone_groups?: TMilestoneGroup[];
  project_id?: number;
  drafted_count?: number;
  created_count?: number;
  total_count?: number;
  groups_count?: number;
}

interface ClientProjectMilestonesViewProps {
  projectId: string;
  project: Project;
  renderTabsOnly?: boolean;
  rightTab?: 'communications';
  initialSelectedMilestoneId?: number | null;
  onMilestoneSelect?: (milestone: Milestone | null) => void;
}

export const ClientProjectMilestonesView: React.FC<ClientProjectMilestonesViewProps> = ({
  projectId,
  project,
  renderTabsOnly,
  initialSelectedMilestoneId,
  onMilestoneSelect,
}) => {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [milestoneGroups, setMilestoneGroups] = useState<TMilestoneGroup[]>([]);
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);
  const [loading, setLoading] = useState(true);

  // Load milestones only
  useEffect(() => {
    const loadMilestones = async () => {
      setLoading(true);
      const isDevelopment = process.env.NODE_ENV === 'development';

      try {
        // Try client-projects endpoint first
        const clientEndpoint = buildApiUrl(API_ENDPOINTS.CLIENT_PROJECT_MILESTONES, { projectId });
        let milestonesResponse = await api.get<MilestonesApiResponse>(clientEndpoint);

        // If 404/405, try fallback
        if (
          (!milestonesResponse.success || !milestonesResponse.data) &&
          (milestonesResponse.status === 404 || milestonesResponse.status === 405)
        ) {
          if (isDevelopment) {
            console.warn(
              `[Client Project] Client-projects milestones endpoint not available (${milestonesResponse.status}), falling back to /projects/:id/milestones`,
            );
          }
          // Fallback to regular projects endpoint
          milestonesResponse = await api.get<MilestonesApiResponse>(
            buildApiUrl(`/hermes-api/v1/projects/${projectId}/milestones`),
          );
        }

        const responseData = milestonesResponse.data || {};
        const milestonesData = (responseData.milestones as Milestone[]) || [];
        const groupsData = (responseData.milestone_groups as TMilestoneGroup[]) || [];

        setMilestones(milestonesData);
        setMilestoneGroups(groupsData);

        // Auto-select milestone based on URL parameter or first milestone
        let selectedMilestoneValue: Milestone | null = null;
        if (initialSelectedMilestoneId) {
          const milestone = milestonesData.find((m) => m.id === initialSelectedMilestoneId);
          if (milestone) {
            selectedMilestoneValue = milestone;
          } else if (milestonesData.length > 0) {
            selectedMilestoneValue = milestonesData[0] ?? null;
          }
        } else if (milestonesData.length > 0) {
          selectedMilestoneValue = milestonesData[0] ?? null;
        }
        setSelectedMilestone(selectedMilestoneValue);
        if (onMilestoneSelect) {
          onMilestoneSelect(selectedMilestoneValue);
        }
      } catch (err) {
        // If error is 404/405, try fallback
        const error = err as Error & { status?: number };
        if (
          error.status === 404 ||
          error.status === 405 ||
          error.message?.includes('404') ||
          error.message?.includes('405')
        ) {
          if (isDevelopment) {
            console.warn(
              '[Client Project] Client-projects milestones endpoint not available, falling back to /projects/:id/milestones',
            );
          }
          try {
            const fallbackResponse = await api.get<MilestonesApiResponse>(
              buildApiUrl(`/hermes-api/v1/projects/${projectId}/milestones`),
            );
            const responseData = fallbackResponse.data || {};
            const milestonesData = (responseData.milestones as Milestone[]) || [];
            const groupsData = (responseData.milestone_groups as TMilestoneGroup[]) || [];
            setMilestones(milestonesData);
            setMilestoneGroups(groupsData);

            // Auto-select milestone
            let selectedMilestoneValue: Milestone | null = null;
            if (initialSelectedMilestoneId) {
              const milestone = milestonesData.find((m) => m.id === initialSelectedMilestoneId);
              if (milestone) {
                selectedMilestoneValue = milestone;
              } else if (milestonesData.length > 0) {
                selectedMilestoneValue = milestonesData[0] ?? null;
              }
            } else if (milestonesData.length > 0) {
              selectedMilestoneValue = milestonesData[0] ?? null;
            }
            setSelectedMilestone(selectedMilestoneValue);
            if (onMilestoneSelect) {
              onMilestoneSelect(selectedMilestoneValue);
            }
          } catch (fallbackErr) {
            console.error('Failed to load milestones (fallback):', fallbackErr);
          }
        } else {
          console.error('Failed to load milestones:', error);
        }
      } finally {
        setLoading(false);
      }
    };

    loadMilestones();
  }, [projectId, initialSelectedMilestoneId, onMilestoneSelect]);

  if (loading) {
    return (
      <Card isPanel>
        <EmptyContent
          icon={<Loader size='lg' />}
          title='Loading milestones...'
          state='info'
          size='small'
          disableAnimation
        />
      </Card>
    );
  }

  if (milestones.length === 0) {
    return (
      <Card isPanel>
        <EmptyContent
          withIconBox
          icon={<IconFlag />}
          title='No milestones created for this project yet.'
          size='small'
          state='default'
        />
      </Card>
    );
  }

  // If renderTabsOnly, just return null (tabs are rendered in parent)
  if (renderTabsOnly) return null;

  // Helper function to get files for a milestone in format for DataCell (like MilestoneCard)
  const getMilestoneFilesForDataCell = (milestone: Milestone) => {
    const files = milestone.parameters?.files || [];
    return (files as (number | string)[])
      .map((fileId) => {
        const file = project.parameters?.files_to_translate?.find((f) => {
          if (!f) return false;
          const fId = typeof f.id === 'number' ? f.id : Number.parseInt(String(f.id), 10);
          const fileIdNum =
            typeof fileId === 'number' ? fileId : Number.parseInt(String(fileId), 10);
          return fId === fileIdNum;
        });
        if (!file) return null;

        const fileName = file.file_name || '';
        let extension = '';
        if (fileName && fileName.includes('.')) {
          const parts = fileName.split('.');
          extension = parts.length > 1 ? parts[parts.length - 1] || '' : '';
        }

        return {
          id: file.id,
          file_name: fileName,
          size: (file as { file_size?: number }).file_size,
          is_placeholder: (file as { is_placeholder?: boolean }).is_placeholder || false,
          file_type: (file as { file_type?: string }).file_type,
          extension: extension,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  };

  // Render a milestone card with all information (read-only version based on MilestoneCard)
  const renderMilestoneCard = (milestone: Milestone) => {
    // Check if milestone is drafted
    const isDrafted = milestone.milestone_status === 'drafted';

    // Use custom_status_label if available, but prioritize draft status
    const effectiveStatus = isDrafted
      ? 'Drafted'
      : milestone.custom_status_label || milestone.status;

    const languages = milestone.parameters?.languages || [];

    // Prepare file attachments array for DataCell (like MilestoneCard)
    const fileAttachments = getMilestoneFilesForDataCell(milestone);

    return (
      <Card
        key={milestone.id}
        disableNegativeMargins
        disablePadding
        variant='contained'
        size='xsmall'
        asChild
      >
        <RadioCardsItem
          value={String(milestone.id)}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
        >
          <CardHeader cardTitle={<DataCell type='project' value={milestone.name} size='small' />} />
          <CardContent
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'stretch',
              justifyContent: 'space-between',
              gap: 'var(--space-2)',
              flexWrap: 'wrap',
              position: 'relative',
            }}
          >
            <Flex gap='2' justify='between' align='center'>
              {/* Due Date - always show, even if not set */}
              {milestone.due_date ? (
                <DataCell
                  noWrapper
                  type='targetDate'
                  value={milestone.due_date}
                  showIcon={false}
                  size='3xsmall'
                  relative={false}
                  style={{ flexShrink: 0 }}
                />
              ) : (
                <Flex align='center' gap='1' style={{ flexShrink: 0 }}>
                  <IconCalendarX size={12} style={{ color: 'var(--gray-9)' }} />
                  <Text size='3xsmall' color='gray'>
                    No Due date
                  </Text>
                </Flex>
              )}
              {/* Status */}
              {effectiveStatus && (
                <DataCell
                  type='status'
                  value={effectiveStatus}
                  entityType='milestone'
                  badgeSize='xsmall'
                />
              )}
            </Flex>
            {/* Files and Languages */}
            <Flex gap='2' align='center' wrap='wrap'>
              {fileAttachments.length > 0 && (
                <DataCell
                  type='fileAttachments'
                  value={fileAttachments}
                  badgeSize='xsmall'
                  noWrapper={true}
                />
              )}
              {languages && languages.length > 0 && (
                <DataCell
                  type='languages'
                  value={languages}
                  maxVisible={3}
                  chipSize='xsmall'
                  noWrapper={true}
                />
              )}
            </Flex>
            {/* Last Updated */}
            {milestone.updated_at && (
              <Flex gap='2' align='center'>
                <DataCell
                  noWrapper
                  type='datetime'
                  value={milestone.updated_at}
                  size='3xsmall'
                  relative={true}
                  showIcon={true}
                />
              </Flex>
            )}
          </CardContent>
        </RadioCardsItem>
      </Card>
    );
  };

  // Grouping logic
  const renderMilestonesContent = () => {
    if (milestoneGroups.length > 0) {
      // Get all milestone IDs that are in groups
      const groupedMilestoneIds = new Set(
        milestoneGroups.flatMap((group) => group.milestoneIds.map((id) => String(id))),
      );

      // Separate milestones into grouped and ungrouped
      const groupedMilestones: Milestone[] = [];
      const ungroupedMilestones: Milestone[] = [];

      milestones.forEach((milestone) => {
        // Use milestone_id if available, otherwise use id
        const milestoneId = milestone.milestone_id
          ? String(milestone.milestone_id)
          : String(milestone.id);
        if (groupedMilestoneIds.has(milestoneId)) {
          groupedMilestones.push(milestone);
        } else {
          ungroupedMilestones.push(milestone);
        }
      });

      return (
        <>
          {/* Render grouped milestones */}
          {milestoneGroups.map((group) => {
            const groupMilestones = groupedMilestones.filter((m) => {
              const milestoneId = m.milestone_id ? String(m.milestone_id) : String(m.id);
              return group.milestoneIds.map((id) => String(id)).includes(milestoneId);
            });

            if (groupMilestones.length === 0) return null;

            return (
              <Flex key={group.id} direction='column' gap='2'>
                <Text
                  size='2xsmall'
                  weight='medium'
                  style={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 1,
                    background: 'var(--gray-2)',
                    padding: 'var(--space-1) var(--card-padding)',
                    marginLeft: 'calc(var(--card-padding) * -1 + 1px)',
                    marginRight: 'calc(var(--card-padding) * -1 + 1px)',
                  }}
                >
                  {group.name}
                </Text>
                <Flex direction='column' gap='2'>
                  {groupMilestones.map(renderMilestoneCard)}
                </Flex>
              </Flex>
            );
          })}

          {/* Render ungrouped milestones if any */}
          {ungroupedMilestones.length > 0 && (
            <Flex direction='column' gap='2'>
              <Text size='2xsmall' weight='medium'>
                Ungrouped milestones:
              </Text>
              <Flex direction='column' gap='2'>
                {ungroupedMilestones.map(renderMilestoneCard)}
              </Flex>
            </Flex>
          )}
        </>
      );
    } else {
      // No groups - render all milestones
      return (
        <Flex direction='column' gap='2'>
          {milestones.map(renderMilestoneCard)}
        </Flex>
      );
    }
  };

  return (
    <Card
      isPanel
      disablePadding
      style={{
        flex: 1,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <ScrollArea style={{ height: '100%' }}>
        <RadioCardsRoot
          style={{ padding: '0 var(--card-padding) var(--space-6)' }}
          value={selectedMilestone ? String(selectedMilestone.id) : undefined}
          onValueChange={(value) => {
            if (value) {
              const milestone = milestones.find((m) => String(m.id) === value);
              if (milestone) {
                setSelectedMilestone(milestone);
                if (onMilestoneSelect) {
                  onMilestoneSelect(milestone);
                }
              }
            } else {
              setSelectedMilestone(null);
              if (onMilestoneSelect) {
                onMilestoneSelect(null);
              }
            }
          }}
          size='1'
        >
          <Flex direction='column' gap='4'>
            {renderMilestonesContent()}
          </Flex>
        </RadioCardsRoot>
      </ScrollArea>
    </Card>
  );
};
