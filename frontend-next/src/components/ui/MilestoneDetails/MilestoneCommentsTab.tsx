'use client';

import React from 'react';
import { Chat } from '@/components/Shared';
import { Flex, Text } from '@/components/ui';
import type { Comment, CommentAttachment } from '@/types/AppData';

interface MilestoneCommentsTabProps {
  milestoneComments: Comment[];
  allAvailableFiles: CommentAttachment[];
  onSendComment: (message: string, attachments?: File[]) => Promise<void>;
  onReattachFiles: () => void;
}

export const MilestoneCommentsTab: React.FC<MilestoneCommentsTabProps> = ({
  milestoneComments,
  allAvailableFiles,
  onSendComment,
  onReattachFiles,
}) => {
  return (
    <>
      {milestoneComments.length === 0 ? (
        <Flex
          direction='column'
          align='center'
          justify='center'
          gap='2'
          style={{
            padding: '48px 24px',
            color: 'var(--gray-9)',
          }}
        >
          <Text size='small'>No comments yet. Start a conversation!</Text>
          <Text size='2xsmall' color='gray'>
            Comments will refresh every 3 seconds
          </Text>
        </Flex>
      ) : (
        <Chat
          comments={milestoneComments}
          variant='condensed'
          maxHeight='100%'
          replyEnabled={true}
          attachEnabled={true}
          reattachEnabled={allAvailableFiles.length > 0}
          onSendMessage={(message, attachments) => {
            void onSendComment(message, attachments);
          }}
          onReattachFiles={onReattachFiles}
        />
      )}
    </>
  );
};
