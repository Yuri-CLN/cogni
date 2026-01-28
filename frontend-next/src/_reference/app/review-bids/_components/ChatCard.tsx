'use client';

import { IconMessageCircle } from '@tabler/icons-react';
import type { ITicketComment } from '@/app/review-bids/_types';
import { Chat } from '@/components/Shared';
import { filterVisibleComments } from '@/components/Shared/Chat/filterVisibleComments';
import { Badge, Card, CardContent, CardHeader, EmptyContent, Spinner } from '@/components/ui';
import type { Comment } from '@/types/AppData';
import { useAccess } from '@/hooks';
import { ACCESS_KEYS } from '@/permissions';

interface Props {
  bidId: string;
  comments: ITicketComment[];
  commentsLoading: boolean;
  onSendMessage: (message: string, attachments?: File[]) => Promise<void>;
  isLocked: boolean;
}

export const ChatCard = ({ comments, commentsLoading, onSendMessage, isLocked }: Props) => {
  const { canRead: canReadAllComments } = useAccess(ACCESS_KEYS.BIDS);
  // Filter comments to get accurate count
  const filteredComments = filterVisibleComments(
    comments as unknown as Comment[],
    canReadAllComments,
  );
  const visibleCount = filteredComments.length;

  return (
    <Card
      isPanel
      size='none'
      divider='left'
      disableNegativeMargins
      style={{
        overflow: 'hidden',
        flex: '1',
      }}
      // variant='soft'
    >
      <CardHeader
        size='small'
        divider
        fixedHeight
        // disableNegativeMargins
        // startSlot={<MessageCircle />}
        style={{ alignItems: 'center' }}
        cardTitle={
          <>
            Communication
            {visibleCount > 0 && (
              <Badge size='xsmall' ml='2'>
                {visibleCount}
              </Badge>
            )}
          </>
        }
      />
      <CardContent
        disablePadding
        style={{
          overflow: 'hidden',
          flex: 1,
          paddingTop: '0 !important',
        }}
      >
        {commentsLoading ? (
          <EmptyContent
            icon={<Spinner />}
            size='small'
            title=' Loading comments...'
            // className='review-bid-page__loading-container'
          />
        ) : visibleCount > 0 ? (
          <Chat
            comments={filteredComments}
            variant='condensed'
            replyEnabled={!isLocked}
            attachEnabled={!isLocked}
            isLocked={isLocked}
            onSendMessage={(message: string, attachments?: File[]) => {
              void onSendMessage(message, attachments);
            }}
          />
        ) : (
          <EmptyContent
            size='small'
            withIconBox
            icon={<IconMessageCircle />}
            title='No comments yet'
          />
        )}
      </CardContent>
    </Card>
  );
};
