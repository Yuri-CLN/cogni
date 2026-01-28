'use client';

import { IconChevronDown, IconFiles } from '@tabler/icons-react';
import React from 'react';
import {
  Badge,
  Flex,
  HoverCardContent,
  HoverCardRoot,
  HoverCardTrigger,
  Skeleton,
  Text,
} from '@/components/ui';
import { FileAttachmentBadge } from '@/components/ui/FileAttachmentBadge';

interface FileAttachment {
  id?: string | number;
  file_name: string;
  size?: number;
  is_placeholder?: boolean;
  mimeType?: string;
  file_type?: string;
  extension?: string;
}

interface FileAttachmentsCellProps {
  value?: unknown;
  render?: () => React.ReactNode;
  badgeSize?: 'xsmall' | 'small' | 'medium';
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function FileAttachmentsCell({ value, render, badgeSize = 'xsmall' }: FileAttachmentsCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  const normalizeAttachment = (item: unknown): FileAttachment | null => {
    // Handle object with file_name
    if (isRecord(item) && typeof item.file_name === 'string') {
      return {
        id: typeof item.id === 'string' || typeof item.id === 'number' ? item.id : undefined,
        file_name: item.file_name,
        size: typeof item.size === 'number' ? item.size : undefined,
        is_placeholder: typeof item.is_placeholder === 'boolean' ? item.is_placeholder : false,
        mimeType: typeof item.mimeType === 'string' ? item.mimeType : undefined,
        file_type: typeof item.file_type === 'string' ? item.file_type : undefined,
        extension: typeof item.extension === 'string' ? item.extension : undefined,
      };
    }
    // Handle string (filename only)
    if (typeof item === 'string' && item.trim() !== '') {
      return {
        file_name: item,
        is_placeholder: false,
      };
    }
    return null;
  };

  const isFileAttachment = (item: FileAttachment | null): item is FileAttachment => item !== null;

  // Normalize value to array of FileAttachment objects
  let attachments: FileAttachment[] = [];

  if (Array.isArray(value)) {
    attachments = value.map(normalizeAttachment).filter(isFileAttachment);
  } else if (isRecord(value) && typeof value.file_name === 'string') {
    // Single file object
    const normalized = normalizeAttachment(value);
    attachments = normalized ? [normalized] : [];
  } else if (typeof value === 'string' && value.trim() !== '') {
    // Single filename string
    const normalized = normalizeAttachment(value);
    attachments = normalized ? [normalized] : [];
  }

  if (attachments.length === 0) {
    return (
      <Text size='2xsmall' color='gray' className='data-cell__file-attachments'>
        —
      </Text>
    );
  }

  // Single file: show badge directly
  if (attachments.length === 1) {
    const file = attachments[0];
    return (
      <FileAttachmentBadge
        fileName={file.file_name}
        size={file.size}
        isPlaceholder={file.is_placeholder}
        badgeSize={badgeSize}
        showSize={file.size !== undefined}
        mimeType={file.mimeType || file.file_type}
        extension={file.extension}
      />
    );
  }

  // Multiple files: show count badge with hover card
  const fileCount = attachments.length;
  const fileCountText = fileCount === 1 ? '1 file' : `${fileCount} files`;

  return (
    <HoverCardRoot>
      <HoverCardTrigger>
        <Badge
          variant='surface'
          color='primary'
          size={badgeSize}
          style={{ cursor: 'pointer' }}
          startIcon={<IconFiles />}
          endIcon={<IconChevronDown />}
        >
          {fileCountText}
        </Badge>
      </HoverCardTrigger>
      <HoverCardContent size='2'>
        <Flex direction='column' gap='2'>
          <Text size='3xsmall' weight='medium'>
            All files ({fileCount})
          </Text>
          <Flex
            gap='1'
            direction='column'
            style={{ alignItems: 'flex-start', justifyContent: 'flex-start' }}
          >
            {attachments.map((file, index) => (
              <FileAttachmentBadge
                key={file.id || index}
                fileName={file.file_name}
                size={file.size}
                isPlaceholder={file.is_placeholder}
                badgeSize={badgeSize}
                showSize={file.size !== undefined}
                mimeType={file.mimeType || file.file_type}
                extension={file.extension}
              />
            ))}
          </Flex>
        </Flex>
      </HoverCardContent>
    </HoverCardRoot>
  );
}

export function FileAttachmentsCellSkeleton() {
  return (
    <Flex gap='1' align='center'>
      <Skeleton style={{ width: '12px', height: '12px', borderRadius: '2px' }} />
      <Skeleton style={{ width: '100px', height: '20px', borderRadius: '4px' }} />
    </Flex>
  );
}

export default FileAttachmentsCell;
