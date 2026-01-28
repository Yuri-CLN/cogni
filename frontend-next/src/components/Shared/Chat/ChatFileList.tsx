'use client';

import { IconX } from '@tabler/icons-react';
import clsx from 'clsx';
import { type FC } from 'react';
import { Badge, Button, FileFormatIcon, Flex } from '@/components/ui';

interface ChatFileListProps {
  files: File[];
  onRemove: (index: number) => void;
  variant?: 'normal' | 'empty-state';
}

export const ChatFileList: FC<ChatFileListProps> = ({ files, onRemove, variant = 'normal' }) => {
  if (files.length === 0) return null;

  const isEmptyState = variant === 'empty-state';

  return (
    <Flex
      mt='1'
      wrap='wrap'
      gap={isEmptyState ? '1' : '2'}
      className={clsx('chat-file-list', isEmptyState && 'chat-file-list--empty-state')}
    >
      {files.map((file, index) => (
        <Badge
          key={index}
          variant='contained'
          gap={isEmptyState ? '1' : '2'}
          startIcon={
            <FileFormatIcon
              fileName={file.name}
              size={'2xsmall'}
              className='chat-file-list__icon'
            />
          }
          endIcon={
            <Button
              isIconOnly
              size='xsmall'
              variant='ghost'
              type='button'
              onClick={() => onRemove(index)}
              className={clsx(
                'chat-file-list__remove-button',
                isEmptyState && 'chat-file-list__remove-button--empty-state',
              )}
              aria-label={`Remove ${file.name}`}
            >
              <IconX />
            </Button>
          }
          className={clsx(
            'chat-file-list__item',
            isEmptyState && 'chat-file-list__item--empty-state',
          )}
        >
          {file.name}
        </Badge>
      ))}
    </Flex>
  );
};
