'use client';

import { type FC } from 'react';
import { DataCell, Text } from '@/components/ui';
import { formatRelativeTime } from '@/utils/dateUtils';

interface ChatMessageTimestampProps {
  timestamp: string;
}

export const ChatMessageTimestamp: FC<ChatMessageTimestampProps> = ({ timestamp }) => {
  const oldDesign = false;

  if (oldDesign) {
    return (
      <Text size='xsmall' color='textSecondary' className='chat-message__timestamp'>
        {formatRelativeTime(timestamp)}
      </Text>
    );
  }
  return <DataCell type='datetime' value={timestamp} />;
};
