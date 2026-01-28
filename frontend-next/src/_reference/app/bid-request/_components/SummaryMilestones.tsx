'use client';

import { IconCalendar, IconFlag } from '@tabler/icons-react';
import {
  Card,
  CardContent,
  CardHeader,
  DataCell,
  EmptyContent,
  Flex,
  ScrollArea,
  Text,
} from '@/components/ui';
import type {
  IBidFileDetails,
  IBidPlaceholderDetails,
  ITimelineSettingsDetails,
  TMilestone,
} from '@/types/bidTypes';

interface SummaryMilestonesProps {
  timelineSettings: ITimelineSettingsDetails;
  files: IBidFileDetails[];
  placeholders: IBidPlaceholderDetails[];
}

export const SummaryMilestones = ({
  timelineSettings,
  files,
  placeholders,
}: SummaryMilestonesProps) => {
  // Helper function to render a milestone card
  const renderMilestoneCard = (milestone: TMilestone) => {
    // Map files from milestone.files (array of file IDs) to file names
    const milestoneFiles =
      milestone.files
        ?.map((fileId) => {
          const file = [...files, ...placeholders].find((f) => f.id === fileId);
          if (!file) return null;

          const isPlaceholder = 'is_placeholder' in file && file.is_placeholder;

          return {
            file_name: file.name,
            is_placeholder: isPlaceholder,
            extension: isPlaceholder
              ? 'extension' in file
                ? file.extension
                : file.name.split('.').pop() || ''
              : file.name.split('.').pop() || '',
          };
        })
        .filter((f) => f !== null) || [];

    return (
      <Card
        key={milestone.id || milestone.milestone_id}
        variant='contained'
        size='xsmall'
        style={{ flexGrow: 0 }}
      >
        <CardHeader
          cardTitle={
            <>
              {/* Milestone name  */}
              <DataCell type='project' value={milestone.name} size='small' />
            </>
          }
          endSlot={
            <>
              {/* Due Date */}
              {milestone.due_date && (
                <DataCell
                  noWrapper
                  type='targetDate'
                  value={milestone.due_date}
                  showIcon={false}
                  size='3xsmall'
                  relative={false}
                  style={{ flexShrink: 0, whiteSpace: 'nowrap' }}
                />
              )}
            </>
          }
        />
        <Flex direction='row' gap='2'>
          {/* Files */}
          {milestoneFiles.length > 0 && (
            <DataCell noWrapper type='fileAttachments' value={milestoneFiles} />
          )}

          {/* Languages */}
          {milestone.languages && milestone.languages.length > 0 && (
            <DataCell noWrapper type='languages' value={milestone.languages} size='small' />
          )}
        </Flex>
      </Card>
    );
  };

  // Check if we have groups
  const renderMilestonesContent = () => {
    if (!timelineSettings.milestones || timelineSettings.milestones.length === 0) {
      return null;
    }

    if (timelineSettings.milestone_groups && timelineSettings.milestone_groups.length > 0) {
      // Get all milestone IDs that are in groups
      const groupedMilestoneIds = new Set(
        timelineSettings.milestone_groups.flatMap((group) => group.milestoneIds),
      );

      // Separate milestones into grouped and ungrouped
      const groupedMilestones: typeof timelineSettings.milestones = [];
      const ungroupedMilestones: typeof timelineSettings.milestones = [];

      timelineSettings.milestones.forEach((milestone) => {
        if (milestone.milestone_id && groupedMilestoneIds.has(milestone.milestone_id)) {
          groupedMilestones.push(milestone);
        } else {
          ungroupedMilestones.push(milestone);
        }
      });

      return (
        <>
          {/* Render grouped milestones */}
          {timelineSettings.milestone_groups.map((group) => {
            const groupMilestones = groupedMilestones.filter(
              (m) => m.milestone_id && group.milestoneIds.includes(m.milestone_id),
            );

            if (groupMilestones.length === 0) return null;

            return (
              <Flex key={group.id} direction='column' gap='2'>
                <Text
                  size='2xsmall'
                  weight='medium'
                  style={{
                    position: 'sticky',
                    top: 0,
                    zIndex: '1',
                    background: 'var(--gray-2)',
                    padding: 'var(--space-1) var(--card-padding)',
                    marginLeft: 'calc(var(--card-padding) * -1 + 1px) ',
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
          <Text size='small' weight='medium'>
            Milestones
          </Text>
          <Flex direction='column' gap='2'>
            {timelineSettings.milestones.map(renderMilestoneCard)}
          </Flex>
        </Flex>
      );
    }
  };

  if (
    !timelineSettings.bid_due_date &&
    !timelineSettings.project_due_date &&
    (!timelineSettings.milestones || timelineSettings.milestones.length === 0)
  ) {
    return null;
  }

  return (
    <Card
      disablePadding
      disableNegativeMargins
      size='small'
      variant='contained'
      color='secondary'
      mt='4'
    >
      <CardHeader divider cardTitle='Milestones' startSlot={<IconCalendar />} align='center' />
      <ScrollArea style={{ maxHeight: 400 }}>
        <CardContent px='4'>
          {timelineSettings.milestones && timelineSettings.milestones.length > 0 ? (
            <Flex direction='column' gap='4' my='4'>
              {renderMilestonesContent()}
            </Flex>
          ) : (
            <EmptyContent
              style={{ minHeight: 0 }}
              // withIconBox
              icon={<IconFlag />}
              tagline='No milestones'
              size='small'
            />
          )}
        </CardContent>
      </ScrollArea>
    </Card>
  );
};
