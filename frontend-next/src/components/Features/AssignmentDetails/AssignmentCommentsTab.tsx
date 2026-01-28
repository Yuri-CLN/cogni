'use client';

import React from 'react';
import { Chat } from '@/components/Shared';
import type { Comment, CommentAttachment } from '@/types/AppData';

interface AssignmentCommentsTabProps {
  assignmentComments: Comment[];
  allAvailableFiles: CommentAttachment[];
  onSendComment: (message: string, attachments?: File[]) => Promise<void>;
  onReattachFiles: () => void;
}

export const AssignmentCommentsTab: React.FC<AssignmentCommentsTabProps> = ({
  assignmentComments,
  allAvailableFiles,
  onSendComment,
  onReattachFiles,
}) => {
  return (
    <>
      <>
        {assignmentComments.length === 0 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '40px',
              color: 'var(--gray-9)',
            }}
          >
            <p>No comments yet for this assignment.</p>
            <p style={{ fontSize: '0.75rem', marginTop: '8px', color: 'var(--gray-8)' }}>
              Comments will refresh every 3 seconds
            </p>
          </div>
        ) : (
          <>
            <Chat
              comments={assignmentComments}
              variant='condensed'
              maxHeight='100%'
              replyEnabled={true}
              attachEnabled={true}
              reattachEnabled={allAvailableFiles.length > 0}
              onSendMessage={(msg, files) => {
                void onSendComment(msg, files);
              }}
              onReattachFiles={onReattachFiles}
            />
          </>
        )}
      </>
    </>
  );
};
