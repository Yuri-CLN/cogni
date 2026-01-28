'use client';

import { IconInbox } from '@tabler/icons-react';
import { type FC } from 'react';
import type { ChatInputProps } from './ChatInput';
import { ChatInput } from './ChatInput';
import { Card, EmptyContent, ScrollArea } from '@/components/ui';

interface ChatEmptyStateProps extends Omit<ChatInputProps, 'variant'> {
  replyEnabled?: boolean;
}

export const ChatEmptyState: FC<ChatEmptyStateProps> = ({
  replyEnabled = false,
  ...chatInputProps
}) => {
  return (
    <>
      <ScrollArea
        scrollbars='vertical'
        style={{
          flex: '1',
        }}
        className='chat__container'
      >
        <Card isPanel size='small' className='chat__messages'>
          <EmptyContent icon={<IconInbox />} title='No messages yet' size='small' />
        </Card>
      </ScrollArea>
      {replyEnabled && <ChatInput {...chatInputProps} />}
    </>
  );
};
