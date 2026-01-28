'use client';

import {
  IconCircleCheck,
  IconClick,
  IconCornerLeftUp,
  IconMessageOff,
  IconRefresh,
  IconRotate2,
} from '@tabler/icons-react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import React, { useState } from 'react';
import { IssueItem } from './IssueItem';
import { adaptIssueCommentsToComments } from './issueChatAdapter';
import { Chat } from '@/components/Shared';
import {
  Badge,
  Blockquote,
  Button,
  Card,
  CardContent,
  CardHeader,
  Code,
  CopyToClipboard,
  DataCell,
  EmptyContent,
  Flex,
  RadioCardsItem,
  RadioCardsRoot,
  ScrollArea,
  Spinner,
  StatusChip,
  Tooltip,
  VisuallyHidden,
} from '@/components/ui';
import type { Issue } from '@/types/AppData';

// Configure dayjs plugins
dayjs.extend(relativeTime);

interface AssignmentIssuesTabProps {
  issues: Issue[];
  loading: boolean;
  onSendComment: (issueId: string, message: string) => Promise<void>;
  onRefresh: () => Promise<void>;
  onUpdateIssueStatus: (issueUuid: string, status: 'resolved' | 'reopened') => Promise<void>;
}

export const AssignmentIssuesTab: React.FC<AssignmentIssuesTabProps> = ({
  issues,
  loading,
  onSendComment,
  onRefresh,
  onUpdateIssueStatus,
}) => {
  const [selectedIssueUuid, setSelectedIssueUuid] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Show spinner only on initial load when there are no issues yet
  if (loading && issues.length === 0) {
    return <Spinner size='1' />;
  }

  // Show empty state only when not loading and no issues
  if (!loading && issues.length === 0) {
    return (
      <EmptyContent
        withIconBox
        icon={<IconMessageOff />}
        size='small'
        title='No issues found'
        description='Issues will refresh while the modal is open'
      />
    );
  }

  const selectedIssue = selectedIssueUuid
    ? issues.find((issue) => issue.uuid === selectedIssueUuid)
    : null;

  const displayDescription = selectedIssue?.description;

  /**
   * Get context text (original translation text)
   */
  const getContextText = (context: unknown): string => {
    if (typeof context === 'string') {
      return context;
    }
    if (context && typeof context === 'object') {
      // Try common fields that might contain the text
      if ('text' in context && typeof context.text === 'string') {
        return context.text;
      }
      if ('content' in context && typeof context.content === 'string') {
        return context.content;
      }
      if ('original' in context && typeof context.original === 'string') {
        return context.original;
      }
    }
    return '';
  };

  /**
   * Get last resolved entry from change_log
   */
  const lastResolvedEntry = (() => {
    if (!selectedIssue?.change_log) return null;
    const resolvedEntries = selectedIssue.change_log
      .filter((log) => log.attr === 'status' && log.to === 'resolved')
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
    return resolvedEntries[0] || null;
  })();

  /**
   * Format relative time
   */
  const formatRelativeTime = (dateString: string): string => {
    return dayjs(dateString).fromNow();
  };

  /**
   * Handle status update
   */
  const handleStatusUpdate = async (status: 'resolved' | 'reopened') => {
    if (!selectedIssueUuid || updatingStatus) return;
    setUpdatingStatus(true);
    try {
      await onUpdateIssueStatus(selectedIssueUuid, status);
    } catch (error) {
      console.error('Failed to update issue status:', error);
      // TODO: Show toast notification
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <Flex style={{ height: '100%', minHeight: 0 }}>
      {/* Left column: Issues list */}
      <Card
        isPanel
        variant='contained'
        size='xsmall'
        disablePadding
        color='secondary'
        divider='right'
        style={{ flex: '0 0 350px', minHeight: 0 }}
      >
        <CardHeader
          cardTitle='Issues'
          size='xsmall'
          endSlot={
            <Tooltip content='Refresh issues'>
              <Button
                variant='ghost'
                size='xsmall'
                onClick={() => void onRefresh()}
                disabled={loading}
                aria-label='Refresh issues'
                startIcon={<IconRefresh className={loading ? 'animate-spin' : ''} />}
              >
                Refresh
              </Button>
            </Tooltip>
          }
        />
        <ScrollArea scrollbars='vertical' style={{ height: '100%' }}>
          <CardContent style={{ flex: 1, minHeight: 0 }} p='2'>
            <RadioCardsRoot
              color='gray'
              highContrast
              value={selectedIssueUuid || undefined}
              onValueChange={(value) => setSelectedIssueUuid(value || null)}
              size='1'
            >
              {issues.map((issue) => (
                <Card
                  disableNegativeMargins
                  disablePadding
                  key={issue.uuid}
                  asChild
                  variant={issue.status === 'resolved' ? 'soft' : 'contained'}
                  color={issue.status === 'resolved' ? 'green' : 'secondary'}
                >
                  <RadioCardsItem
                    value={issue.uuid}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
                  >
                    <IssueItem issue={issue} />
                  </RadioCardsItem>
                </Card>
              ))}
            </RadioCardsRoot>
          </CardContent>
        </ScrollArea>
      </Card>

      {/* Right column: Issue details */}
      <Card isPanel disablePadding size='none'>
        {!selectedIssue ? (
          <EmptyContent
            withIconBox
            icon={<IconClick />}
            size='small'
            title='Select an issue to view details'
            description='Choose an issue from the list to see its details and comments'
          />
        ) : (
          <>
            <CardHeader
              size='small'
              cardTitle={
                <CopyToClipboard value={selectedIssue.uid}>
                  <DataCell noWrapper type='id' value={selectedIssue.uid} size='xsmall' />
                </CopyToClipboard>
              }
              endSlot={
                <Flex align='center' gap='2'>
                  {/* Action buttons */}
                  {(selectedIssue.status === 'open' || selectedIssue.status === 'reopened') && (
                    <Button
                      variant='contained'
                      size='small'
                      onClick={() => void handleStatusUpdate('resolved')}
                      disabled={updatingStatus}
                      startIcon={
                        updatingStatus ? <Spinner size='1' /> : <IconCircleCheck size={16} />
                      }
                    >
                      Resolve
                    </Button>
                  )}
                  {selectedIssue.status === 'resolved' && (
                    <Button
                      variant='outlined'
                      size='small'
                      onClick={() => void handleStatusUpdate('reopened')}
                      disabled={updatingStatus}
                      startIcon={updatingStatus ? <Spinner size='1' /> : <IconRotate2 size={16} />}
                    >
                      Reopen
                    </Button>
                  )}
                </Flex>
              }
              divider
            />
            {/* Status callout - show only when resolved */}
            {selectedIssue.status === 'resolved' && lastResolvedEntry && (
              <Badge
                color='success'
                variant='soft'
                size='medium'
                startIcon={<IconCircleCheck />}
                style={{ borderRadius: 0 }}
              >
                Resolved by {lastResolvedEntry.by.name} {formatRelativeTime(lastResolvedEntry.at)}
              </Badge>
            )}

            <CardHeader
              size='small'
              divider
              tagline={
                <>
                  {/* Original translation text block (yellow/orange) */}
                  {getContextText(selectedIssue.context) && (
                    <Blockquote color='amber' size='2' style={{ marginBottom: 'var(--space-2)' }}>
                      {getContextText(selectedIssue.context)}
                    </Blockquote>
                  )}
                </>
              }
              cardTitle={
                displayDescription &&
                displayDescription.trim() && (
                  <Code size='3' color='gray' highContrast my='1'>
                    {displayDescription}
                  </Code>
                )
              }
            >
              <Flex px='2' direction='column' gap='3'>
                {/* Top row: Avatar, ID, Status, Issue number */}
                <Flex align='center' gap='2' justify='between' wrap='wrap'>
                  <Flex align='center' gap='1'>
                    <IconCornerLeftUp style={{ color: 'var(--gray-a6' }} />
                    <DataCell
                      noWrapper
                      type='user'
                      showEmail={false}
                      iconSize='xsmall'
                      size='3xsmall'
                      showAvatar={true}
                      value={selectedIssue.reporter}
                      viewMode='compact'
                    />
                    ・
                    <DataCell
                      noWrapper
                      type='datetime'
                      showEmail={false}
                      iconSize='3xsmall'
                      size='3xsmall'
                      value={selectedIssue.created_at}
                    />
                    ・
                    <StatusChip entityType='issue' status={selectedIssue.status} size='xsmall' />
                  </Flex>
                </Flex>
              </Flex>
            </CardHeader>

            {/* Comments section */}
            <Chat
              beforeSlot={
                <VisuallyHidden>
                  <CardHeader
                    size='small'
                    divider
                    style={{ marginBottom: 'var(--space-2)' }}
                    tagline={
                      <>
                        {/* Original translation text block (yellow/orange) */}
                        {getContextText(selectedIssue.context) && (
                          <Blockquote
                            color='amber'
                            size='2'
                            style={{ marginBottom: 'var(--space-2)' }}
                          >
                            {getContextText(selectedIssue.context)}
                          </Blockquote>
                        )}
                      </>
                    }
                    cardTitle={
                      displayDescription &&
                      displayDescription.trim() && (
                        <Code size='3' color='gray' highContrast my='1'>
                          {displayDescription}
                        </Code>
                      )
                    }
                  >
                    <Flex px='2' direction='column' gap='3'>
                      {/* Top row: Avatar, ID, Status, Issue number */}
                      <Flex align='center' gap='2' justify='between' wrap='wrap'>
                        <Flex align='center' gap='1'>
                          <IconCornerLeftUp style={{ color: 'var(--gray-a6' }} />
                          <DataCell
                            noWrapper
                            type='user'
                            showEmail={false}
                            iconSize='xsmall'
                            size='3xsmall'
                            showAvatar={true}
                            value={selectedIssue.reporter}
                            viewMode='compact'
                          />
                          ・
                          <DataCell
                            noWrapper
                            type='datetime'
                            showEmail={false}
                            iconSize='3xsmall'
                            size='3xsmall'
                            value={selectedIssue.created_at}
                          />
                          ・
                          <StatusChip
                            entityType='issue'
                            status={selectedIssue.status}
                            size='xsmall'
                          />
                        </Flex>
                      </Flex>
                    </Flex>
                  </CardHeader>
                </VisuallyHidden>
              }
              comments={adaptIssueCommentsToComments(
                selectedIssue.comments || [],
                selectedIssue.change_log || [],
              )}
              variant='condensed'
              replyEnabled
              maxHeight='100%'
              onSendMessage={(message) => {
                if (selectedIssueUuid) {
                  void onSendComment(selectedIssueUuid, message);
                }
              }}
            />
          </>
        )}
      </Card>
    </Flex>
  );
};
