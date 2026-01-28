'use client';

import clsx from 'clsx';
import { type FC } from 'react';
import { ChatMessageContent } from './ChatMessageContent';
import { ChatMessageHeader } from './ChatMessageHeader';
import { ChatMessageTimestamp } from './ChatMessageTimestamp';
import { Avatar, Badge, Box, Card, DataCell, Flex, Grid } from '@/components/ui';
import { type Comment } from '@/types/AppData';
import { formatRelativeTime } from '@/utils/dateUtils';

interface ChatMessageProps {
  comment: Comment;
  variant?: 'normal' | 'condensed';
}

export const ChatMessage: FC<ChatMessageProps> = ({ comment, variant = 'normal' }) => {
  const isCondensed = variant === 'condensed';
  const isInternal = !comment.public

  if (isCondensed) {
    // Condensed view: username to left of time, no border, just vertical line
    return (
      <Card
        size='xsmall'
        variant='contained'
        color='secondary'
        className={clsx('chat-message', 'chat-message--condensed')}
      >
        {/* Header: Name + Time on same line */}
        <ChatMessageHeader
          authorName={comment.author.name}
          timestamp={formatRelativeTime(comment.created_at)}
          isInternal={isInternal}
        />

        {/* Message with vertical line */}
        <Flex
          direction='row'
          gap='2'
          className='chat-message__container chat-message__container--condensed'
        >
          {/* Vertical colored line */}

          <Box
            className={clsx(
              'chat-message__vertical-line',
              isInternal && 'chat-message__vertical-line--internal',
            )}
          />

          {/* Message content */}
          <ChatMessageContent comment={comment} variant={variant} isInternal={isInternal} />
        </Flex>
      </Card>
    );
  }

  // Normal view
  return (
    <Grid gap='3' className={clsx('chat-message__container normal')}>
      {/* Left Side: Avatar and Name - Outside the box */}
      <Flex align='center' gap='2' className='chat-message__left-section'>
        <Avatar
          variant='contained'
          fallback={comment.author.name.charAt(0).toUpperCase()}
          color='primary'
          size='small'
        />
        <DataCell type='userName' value={comment.author.name} />
      </Flex>

      <Flex flexGrow='1'>
        <ChatMessageContent comment={comment} variant={variant} isInternal={isInternal} />
      </Flex>

      {/* Right Side: Message Box and Timestamp */}
      <Flex gap='3' className='chat-message__right-section'>
        {/* Message Box - Contains only message and files */}

        {/* Timestamp Section - Right of message box */}
        <Flex
          direction='column'
          justify='start'
          gap='1'
          className='chat-message__timestamp-section'
        >
          <ChatMessageTimestamp timestamp={comment.created_at} />

          {/* Internal Badge - Below timestamp */}
          {isInternal && (
            <Badge size='xsmall' variant='surface' color='warning'>
              Internal
            </Badge>
          )}
        </Flex>
      </Flex>
    </Grid>
  );
};
