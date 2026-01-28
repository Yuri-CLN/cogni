'use client';

import clsx from 'clsx';
import { type FC } from 'react';
import { ChatMessageAttachments } from './ChatMessageAttachments';
import { Card, Flex, Text } from '@/components/ui';
import type { Comment } from '@/types/AppData';

interface ChatMessageContentProps {
  comment: Comment;
  variant?: 'normal' | 'condensed';
  isInternal?: boolean;
}

export const ChatMessageContent: FC<ChatMessageContentProps> = ({
  comment,
  variant = 'normal',
  isInternal = false,
}) => {
  const isCondensed = variant === 'condensed';
  const messageText = comment.plain_body || comment.body || '';

  if (isCondensed) {
    return (
      <Flex direction='column' gap='2' style={{ flex: 1, minWidth: 20 }}>
        <Text
          size='small'
          color='textPrimary'
          className='chat-message__content-text chat-message__content-text--condensed'
        >
          {messageText}
        </Text>
        <ChatMessageAttachments attachments={comment.attachments} variant={variant} />
      </Flex>
    );
  }

  return (
    <Card
      size='xsmall'
      variant='contained'
      color={isInternal ? 'warning' : 'default'}
      className={clsx(
        'chat-message__content-box',
        isInternal && 'chat-message__content-box--internal',
      )}
    >
      <Text size='2xsmall' color='textPrimary' className='chat-message__content-text'>
        {messageText}
      </Text>
      <ChatMessageAttachments attachments={comment.attachments} variant={variant} />
    </Card>
  );
};
