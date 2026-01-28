'use client';

import { IconCalendar, IconClock } from '@tabler/icons-react';
import { type FC, useState } from 'react';
import { getFileInfoFromExtension } from '@/components/ui/FileFormatIcon/FileFormatIcon';
import {
  Badge,
  Button,
  Card,
  DataCell,
  FileFormatIcon,
  Flex,
  LocaleTag,
  MethodologyBadge,
  Text,
} from '@/components/ui';
import { formatRelativeTime, formatTargetDate } from '@/utils/dateUtils';
import { getStatusConfig } from '@/utils/statusConfig';

export interface MilestoneItem {
  id: string | number;
  name: string;
  dueDate?: string;
  statusLabel?: string;
  updatedAt?: string;
  languages?: string[];
  files?: Array<{
    id: string | number;
    name: string;
    extension?: string;
    word_count?: number;
    methodology?: string;
    is_placeholder?: boolean;
  }>;
}

interface MilestonesListProps {
  milestones: MilestoneItem[];
  collapse?: {
    initialCount: number;
  };
  selectedId?: string | number;
  onSelect?: (milestone: MilestoneItem | null) => void;
}

export const MilestonesList: FC<MilestonesListProps> = ({
  milestones,
  collapse,
  selectedId,
  onSelect,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!milestones.length) {
    return (
      <Flex p='4' justify='center' align='center'>
        <Text size='small' color='gray'>
          No milestones created for this project yet.
        </Text>
      </Flex>
    );
  }

  const shouldCollapse = collapse && milestones.length > collapse.initialCount;
  const displayCount = shouldCollapse && !isExpanded ? collapse.initialCount : milestones.length;
  const displayedMilestones = milestones.slice(0, displayCount);

  return (
    <Flex direction='column' gap='4'>
      {displayedMilestones.map((milestone) => {
        const normalizedStatus =
          typeof milestone.statusLabel === 'string'
            ? milestone.statusLabel.toUpperCase().replace(/[_-]/g, ' ')
            : '';
        const statusConfig = getStatusConfig(normalizedStatus);
        const StatusIcon = statusConfig.icon;
        const isSelected = selectedId !== undefined && selectedId === milestone.id;

        // Format due date
        const dueDateInfo = milestone.dueDate ? formatTargetDate(milestone.dueDate) : null;
        const dueDateFormatted =
          !milestone.dueDate ||
          dueDateInfo?.formatted === 'Invalid date' ||
          dueDateInfo?.formatted === 'No date set'
            ? 'Not set'
            : dueDateInfo?.formatted || 'Not set';
        const dueDateColor =
          !milestone.dueDate ||
          dueDateInfo?.formatted === 'Invalid date' ||
          dueDateInfo?.formatted === 'No date set'
            ? 'var(--gray-9)'
            : dueDateInfo?.isOverdue
              ? 'var(--red-11)'
              : dueDateInfo?.isToday
                ? 'var(--orange-11)'
                : dueDateInfo?.isSoon
                  ? 'var(--amber-11)'
                  : 'var(--gray-9)';

        return (
          <Card
            key={milestone.id}
            onClick={() => {
              if (onSelect) {
                onSelect(isSelected ? null : milestone);
              }
            }}
            style={{
              padding: '16px',
              cursor: onSelect ? 'pointer' : 'default',
              border: isSelected ? '2px solid var(--accent-9)' : '1px solid var(--gray-4)',
              backgroundColor: isSelected ? 'var(--accent-2)' : 'var(--gray-1)',
              transition: 'all 0.2s',
            }}
          >
            {/* Header */}
            <Flex align='center' gap='2' mb='3'>
              <Text size='small' weight='medium' style={{ flex: 1 }}>
                {milestone.name}
              </Text>
              {milestone.statusLabel && (
                <Flex
                  align='center'
                  gap='1'
                  style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    backgroundColor: statusConfig.bgColor,
                    fontSize: '0.7rem',
                    fontWeight: '500',
                    color: statusConfig.color,
                  }}
                >
                  <StatusIcon size={12} />
                  <Text size='3xsmall' weight='medium'>
                    {statusConfig.label}
                  </Text>
                </Flex>
              )}
            </Flex>

            {/* Due Date and Last Updated */}
            <Flex align='center' gap='2' mb='3' wrap='wrap'>
              {/* Due Date */}
              <Flex align='center' gap='1' style={{ color: dueDateColor }}>
                <IconCalendar size={12} />
                <Text size='3xsmall'>Due: {dueDateFormatted}</Text>
              </Flex>
              {/* Last Updated */}
              {milestone.updatedAt && (
                <Flex align='center' gap='1'>
                  <IconClock size={12} />
                  <Text size='3xsmall' color='gray'>
                    {formatRelativeTime(milestone.updatedAt)}
                  </Text>
                </Flex>
              )}
            </Flex>

            {/* Languages */}
            {milestone.languages && milestone.languages.length > 0 && (
              <Flex gap='1' wrap='wrap' mb='3'>
                {milestone.languages.map((lang) => (
                  <LocaleTag key={lang} localeCode={lang} size='small' variant='table' />
                ))}
              </Flex>
            )}

            {/* Files */}
            {milestone.files && milestone.files.length > 0 && (
              <Flex direction='column' gap='2'>
                {milestone.files.map((file) => {
                  // For placeholder files, use extension to determine icon format
                  const isPlaceholder = file.is_placeholder;
                  const extension =
                    file.extension || (file.name.includes('.') ? file.name.split('.').pop() : '');
                  const fileInfo = extension ? getFileInfoFromExtension(extension) : null;

                  // Determine fileName for FileFormatIcon
                  // For placeholder: use extension as fileName so icon is determined correctly
                  // For regular files: use full file name
                  const iconFileName = isPlaceholder && extension ? `.${extension}` : file.name;

                  return (
                    <Flex key={file.id} align='center' gap='2' wrap='wrap'>
                      <Flex mr='auto' align='center' gap='2'>
                        <Badge
                          variant='contained'
                          size='xsmall'
                          startIcon={
                            <FileFormatIcon
                              fileName={iconFileName}
                              format={fileInfo?.format}
                              color={fileInfo?.color}
                              icon={fileInfo?.icon}
                              size='2xsmall'
                            />
                          }
                        >
                          {file.name}
                        </Badge>
                      </Flex>
                      {file.word_count && (
                        <DataCell showTooltip showIcon type='wordsCount' value={file.word_count} />
                      )}
                      {file.methodology && (
                        <MethodologyBadge
                          methodology={file.methodology}
                          size='xsmall'
                          showTooltip={true}
                        />
                      )}
                    </Flex>
                  );
                })}
              </Flex>
            )}
          </Card>
        );
      })}

      {/* Show More / Show Less Button */}
      {shouldCollapse && (
        <Flex justify='center' mt='2'>
          <Button variant='ghost' size='small' onClick={() => setIsExpanded(!isExpanded)}>
            {isExpanded ? 'Show less' : `Show all (${milestones.length})`}
          </Button>
        </Flex>
      )}
    </Flex>
  );
};
