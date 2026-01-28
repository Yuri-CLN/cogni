'use client';

import { IconFileText, IconTypography } from '@tabler/icons-react';
import React from 'react';
import { Flex, Skeleton, Text } from '@/components/ui';

interface FilesWordsCellProps {
  value?: unknown;
  render?: () => React.ReactNode;
}

interface FilesWordsData {
  fileCount: number;
  wordCount: number;
}

function FilesWordsCell({ value, render }: FilesWordsCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  // Handle value as FilesWordsData object or extract from row
  let fileCount = 0;
  let wordCount = 0;

  if (value && typeof value === 'object' && 'fileCount' in value && 'wordCount' in value) {
    const data = value as FilesWordsData;
    fileCount = typeof data.fileCount === 'number' ? data.fileCount : 0;
    wordCount = typeof data.wordCount === 'number' ? data.wordCount : 0;
  }

  return (
    <Flex direction='column' gap='1' className='data-cell__files-words'>
      <Flex align='center' gap='1'>
        <IconFileText size={12} style={{ color: 'var(--gray-9)', flexShrink: 0 }} />
        <Text size='1' className='data-cell__files-words-count'>
          {fileCount}
        </Text>
      </Flex>
      <Flex align='center' gap='1'>
        <IconTypography size={12} style={{ color: 'var(--gray-9)', flexShrink: 0 }} />
        <Text size='1' className='data-cell__files-words-count'>
          {wordCount > 0 ? wordCount.toLocaleString() : '0'}
        </Text>
      </Flex>
    </Flex>
  );
}

export function FilesWordsCellSkeleton() {
  return (
    <Flex direction='column' gap='1'>
      <Flex align='center' gap='1'>
        <Skeleton style={{ width: '12px', height: '12px', borderRadius: '2px' }} />
        <Skeleton style={{ width: '30px', height: '14px', borderRadius: '4px' }} />
      </Flex>
      <Flex align='center' gap='1'>
        <Skeleton style={{ width: '12px', height: '12px', borderRadius: '2px' }} />
        <Skeleton style={{ width: '50px', height: '14px', borderRadius: '4px' }} />
      </Flex>
    </Flex>
  );
}

export default FilesWordsCell;
