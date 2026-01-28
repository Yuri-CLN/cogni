'use client';

import { IconArrowRight } from '@tabler/icons-react';
import clsx from 'clsx';
import React from 'react';
import {
  Badge,
  FileFormatIcon,
  type FileFormatIconSize,
  Flex,
  HoverCardContent,
  HoverCardRoot,
  HoverCardTrigger,
  Skeleton,
  Text,
  type TextSize,
} from '@/components/ui';

interface FileNameCellProps {
  value?: unknown;
  filename?: string;
  mimeType?: string;
  showIcon?: boolean;
  truncate?: boolean;
  endSlot?: React.ReactNode;
  className?: string;
  render?: () => React.ReactNode;
  noWrapper?: boolean;
  size?: 'xsmall' | 'small' | 'medium' | 'large' | 'inherit' | TextSize;
  iconSize?: FileFormatIconSize;
  underlinedLink?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  compact?: boolean;
  maxVisible?: number;
  chipSize?: 'xsmall' | 'small' | 'medium';
}

function FileNameCell({
  value,
  size = 'xsmall',
  filename,
  mimeType,
  showIcon = true,
  truncate = true,
  endSlot,
  className,
  render,
  noWrapper: _noWrapper,
  iconSize,
  underlinedLink,
  onClick,
  compact = false,
  maxVisible = 2,
  chipSize = 'xsmall',
}: FileNameCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  // Handle compact mode with arrays
  if (compact) {
    // Handle array of filenames
    let files: string[] = [];
    if (Array.isArray(value)) {
      files = value.filter(
        (item): item is string => typeof item === 'string' && item.trim() !== '',
      );
    } else if (typeof value === 'string' && value.trim() !== '') {
      files = [value];
    } else if (filename) {
      files = [filename];
    }

    if (files.length === 0) {
      return (
        <Text size='2xsmall' color='gray' className='data-cell__file-name'>
          —
        </Text>
      );
    }

    const visibleFiles = files.slice(0, maxVisible);
    const remainingCount = files.length - maxVisible;

    return (
      <Flex gap='1' wrap='wrap' align='center' className={clsx('data-cell__file-name', className)}>
        {visibleFiles.map((fileName, index) => (
          <Badge
            key={index}
            variant='contained'
            size={chipSize}
            startIcon={
              <FileFormatIcon
                fileName={fileName}
                mimeType={mimeType}
                size={iconSize || '2xsmall'}
              />
            }
          >
            {fileName}
          </Badge>
        ))}
        {remainingCount > 0 && (
          <HoverCardRoot>
            <HoverCardTrigger>
              <Badge
                variant='surface'
                color='primary'
                size={chipSize}
                style={{ cursor: 'pointer' }}
              >
                +{remainingCount}
              </Badge>
            </HoverCardTrigger>
            <HoverCardContent size='2'>
              <Flex direction='column' gap='2'>
                <Text size='3xsmall' weight='medium'>
                  All files ({files.length})
                </Text>
                <Flex gap='1' wrap='wrap'>
                  {files.map((fileName, index) => (
                    <Badge
                      key={index}
                      variant='surface'
                      size={chipSize}
                      startIcon={
                        <FileFormatIcon
                          fileName={fileName}
                          mimeType={mimeType}
                          size={iconSize || '2xsmall'}
                        />
                      }
                    >
                      {fileName}
                    </Badge>
                  ))}
                </Flex>
              </Flex>
            </HoverCardContent>
          </HoverCardRoot>
        )}
      </Flex>
    );
  }

  // Original logic for non-compact mode
  // Extract filename from value if filename prop is not provided
  const displayFilename = filename || (value as string) || '';

  if (!displayFilename) {
    return (
      <Text size='2' color='gray'>
        —
      </Text>
    );
  }

  const isClickable = !!onClick && !!underlinedLink;

  const handleClick = (e: React.MouseEvent) => {
    if (!isClickable || !onClick) return;
    onClick(e);
    e.stopPropagation();
  };

  const iconElement = showIcon ? (
    <span style={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center' }}>
      <FileFormatIcon fileName={displayFilename} mimeType={mimeType} size={iconSize || 'small'} />
    </span>
  ) : null;

  const endSlotElement = endSlot ? (
    <span style={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center' }}>{endSlot}</span>
  ) : null;

  const arrowIconElement = underlinedLink ? (
    <span style={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center' }}>
      <IconArrowRight className='underlinedLinkIcon' />
    </span>
  ) : null;

  const textElement = (
    <span
      style={
        truncate
          ? {
              display: 'block',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: '100%',
              minWidth: 0,
              flex: 1,
            }
          : { minWidth: 0, flex: 1 }
      }
      title={truncate ? displayFilename : undefined}
    >
      <Text as='span' size={size} weight='medium' style={{ display: 'inline' }}>
        {displayFilename}
      </Text>
    </span>
  );

  const content = (
    <span
      onClick={handleClick}
      className={clsx(
        'data-cell__file-name',
        className,
        underlinedLink && 'data-cell--underlined-link',
      )}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--space-2)',
        minWidth: 0,
        width: truncate ? '100%' : undefined,
        cursor: isClickable ? 'pointer' : undefined,
      }}
    >
      {iconElement}
      {textElement}
      {arrowIconElement}
      {endSlotElement}
    </span>
  );

  return content;
}

export function FileNameCellSkeleton() {
  return (
    <Flex gap='2' align='center'>
      <Skeleton style={{ width: '32px', height: '32px', borderRadius: '4px' }} />
      <Skeleton style={{ width: '180px', height: '16px', borderRadius: '4px' }} />
    </Flex>
  );
}

export default FileNameCell;
