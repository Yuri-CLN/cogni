'use client';

import {
  IconAlignLeft,
  IconCornerDownRight,
  IconFileText,
  IconTypography,
} from '@tabler/icons-react';
import React from 'react';
import {
  Badge,
  CardContent,
  CardHeader,
  Code,
  DataCell,
  Flex,
  StatusChip,
  Text,
} from '@/components/ui';
import type { Issue } from '@/types/AppData';

interface IssueItemProps {
  issue: Issue;
}

/**
 * Get icon for scope type
 */
function getScopeIcon(scope: string) {
  switch (scope?.toLowerCase()) {
    case 'paragraph':
      return <IconFileText />;
    case 'sentence':
      return <IconAlignLeft />;
    case 'word':
      return <IconTypography />;
    default:
      return <IconFileText />;
  }
}

/**
 * Presentational component for issue content in RadioCard
 * Displays user, ID with scope icon, status, paragraph_identifier, and description
 */
export const IssueItem: React.FC<IssueItemProps> = ({ issue }) => {
  const description = issue.description || 'No description';
  const descriptionPreview =
    description.length > 60 ? `${description.substring(0, 60)}...` : description;

  // Convert reporter to UserCell format
  const reporterUser = {
    id: issue.reporter.uuid,
    name: issue.reporter.name,
    email: issue.reporter.email,
  };

  return (
    <>
      <CardHeader
        size='small'
        cardTitle={<DataCell type='userName' value={reporterUser} size='xsmall' />}
        endSlot={
          <Flex direction='row' gap='2'>
            <DataCell type='id' value={issue.uid} size='3xsmall' />
            <StatusChip entityType='issue' status={issue.status} size='xsmall' />
          </Flex>
        }
        style={{ paddingBottom: 0 }}
      />
      <CardContent style={{ padding: 'var(--space-4)' }}>
        <Flex direction='column' gap='2' style={{ width: '100%' }} mb='2'>
          <Flex align='center' gap='1' wrap='wrap'>
            <IconCornerDownRight style={{ color: 'var(--gray-a6)' }} />
            <Badge size='xsmall' variant='ghost' color='gray' startIcon={getScopeIcon(issue.scope)}>
              {issue.scope}
            </Badge>

            {issue.paragraph_identifier && (
              <>
                <Text size='1' color='gray'>
                  :
                </Text>
                <Badge size='xsmall' variant='ghost' color='gray'>
                  {issue.paragraph_identifier}
                </Badge>
              </>
            )}
          </Flex>
        </Flex>
        {/* Description */}
        <Code size='2' color='gray' highContrast style={{ flex: 1, minWidth: 0 }}>
          {descriptionPreview}
        </Code>
      </CardContent>
    </>
  );
};
