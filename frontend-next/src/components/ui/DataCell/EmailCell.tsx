'use client';

import React from 'react';
import { CopyToClipboard, Link, Skeleton, Text, type TextProps } from '@/components/ui';

interface EmailCellProps {
  value?: unknown;
  truncate?: boolean;
  size?: TextProps['size'];
  render?: () => React.ReactNode;
  linkSize?: TextProps['size'];
}

function EmailCell({ value, truncate = false, size, linkSize, render }: EmailCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  const email = typeof value === 'string' ? value : '';
  // Use linkSize if provided, otherwise use size, with default fallback
  const effectiveSize = linkSize || size || '2xsmall';

  if (!email) {
    return (
      <Text size={effectiveSize} color='gray' className='data-cell__email'>
        —
      </Text>
    );
  }

  if (truncate) {
    // Use CopyToClipboard with truncate styles like ProjectCell
    return (
      <CopyToClipboard value={email} buttonSize='xsmall'>
        <span
          className='copy-to-clipboard__content'
          style={{
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            maxWidth: '100%',
            minWidth: 0,
            width: '100%',
          }}
          title={email}
        >
          <Link
            href={`mailto:${email}`}
            asChild
            color='blue'
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          >
            <Text
              size={effectiveSize}
              as='a'
              color='blue'
              className='data-cell__email'
              style={{ display: 'inline' }}
            >
              {email}
            </Text>
          </Link>
        </span>
      </CopyToClipboard>
    );
  }

  // Without truncate, use CopyToClipboard with Link directly
  return (
    <CopyToClipboard value={email} buttonSize='xsmall'>
      <Link
        href={`mailto:${email}`}
        asChild
        color='blue'
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
      >
        <Text size={effectiveSize} as='a' color='blue' className='data-cell__email'>
          {email}
        </Text>
      </Link>
    </CopyToClipboard>
  );
}

export function EmailCellSkeleton() {
  return <Skeleton style={{ width: '180px', height: '16px', borderRadius: '4px' }} />;
}

export default EmailCell;
