'use client';

import { IconInbox } from '@tabler/icons-react';
import React from 'react';
import { Chat } from '@/components/Shared';
import { EmptyContent, Spinner } from '@/components/ui';
import type { Comment, CommentAttachment } from '@/types/AppData';

interface AssignmentCommunicationTabProps {
  communicationLogComments: Comment[];
  communicationLogLoading: boolean;
  hasCommunicationTicket: boolean;
  allAvailableFiles: CommentAttachment[];
  onSendComment: (message: string, attachments?: File[]) => Promise<void>;
  onReattachFiles: () => void;
}

export const AssignmentCommunicationTab: React.FC<AssignmentCommunicationTabProps> = ({
  communicationLogComments,
  communicationLogLoading,
  hasCommunicationTicket,
  allAvailableFiles,
  onSendComment,
  onReattachFiles,
}) => {
  return (
    <>
      {communicationLogLoading ? (
        <EmptyContent
          withIconBox
          size='small'
          icon={<Spinner size='1' />}
          description='Loading communication log...'
        />
      ) : !hasCommunicationTicket ? (
        <EmptyContent
          withIconBox
          size='small'
          icon={<IconInbox />}
          description='No communication ticket associated with this assignment.'
        />
      ) : communicationLogComments.length === 0 ? (
        <EmptyContent
          withIconBox
          size='small'
          icon={<IconInbox />}
          title='No communication log entries yet.'
          description='Comments will refresh every 3 seconds'
        />
      ) : (
        <Chat
          comments={communicationLogComments}
          variant='condensed'
          replyEnabled={true}
          attachEnabled={true}
          reattachEnabled={allAvailableFiles.length > 0}
          onSendMessage={(msg, files) => {
            void onSendComment(msg, files);
          }}
          onReattachFiles={onReattachFiles}
        />
      )}
    </>
  );
};
