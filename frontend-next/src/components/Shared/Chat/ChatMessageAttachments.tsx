'use client';

import clsx from 'clsx';
import { IconPaperclip } from '@tabler/icons-react';
import { type FC } from 'react';
import { Badge, Box, DataCell, Link } from '@/components/ui';
import type { Comment } from '@/types/AppData';

interface ChatMessageAttachmentsProps {
  attachments: Comment['attachments'];
  variant?: 'normal' | 'condensed';
}

export const ChatMessageAttachments: FC<ChatMessageAttachmentsProps> = ({
  attachments,
  variant = 'normal',
}) => {
  if (!attachments || attachments.length === 0) return null;

  const isCondensed = variant === 'condensed';

  return (
    <Box mt='4' className={clsx('chat-attachments', isCondensed && 'chat-attachments--condensed')}>
      {attachments.map((attachment) => (
        <Link
          href={attachment.content_url}
          target='_blank'
          rel='noopener noreferrer'
          className='chat-attachments__link'
          key={attachment.id}
        >
          <Badge
            size='xsmall'
            variant='contained'
            // className={clsx(
            //   'chat-attachments__item',
            //   isCondensed && 'chat-attachments__item--condensed',
            // )}
            startIcon={
              <IconPaperclip size={isCondensed ? 10 : 12} className='chat-attachments__icon' />
            }
            endIcon={
              <DataCell
                color='textSecondary'
                size={isCondensed ? '2xsmall' : '2xsmall'}
                noWrapper
                type='fileSize'
                value={attachment.size}
                className={clsx(
                  'chat-attachments__size',
                  isCondensed && 'chat-attachments__size--condensed',
                )}
              />
            }
          >
            <DataCell
              noWrapper
              type='fileName'
              truncate
              size='inherit'
              showIcon={false}
              value={attachment.file_name}
            />
          </Badge>
        </Link>
      ))}
    </Box>
  );
};
