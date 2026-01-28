'use client';

import { type FC } from 'react';
import { Badge, CardHeader, Text } from '@/components/ui';

interface ChatMessageHeaderProps {
  authorName: string;
  timestamp: string;
  isInternal?: boolean;
}

export const ChatMessageHeader: FC<ChatMessageHeaderProps> = ({
  authorName,
  timestamp,
  isInternal = false,
}) => {
  return (
    <CardHeader
      align='center'
      gap='2'
      className='chat-message__header'
      endSlot={
        <Text size='3xsmall' color='textSecondary'>
          {timestamp}
        </Text>
      }
    >
      <Text size='3xsmall' weight='bold' className='chat-message__author-name'>
        {authorName}
        {isInternal && (
          <Badge size='xsmall' variant='surface' color='warning' ml='2'>
            Internal
          </Badge>
        )}
      </Text>
    </CardHeader>
  );
};
