'use client';

import { IconArrowRight, IconArrowUpRight } from '@tabler/icons-react';
import clsx from 'clsx';
import Link from 'next/link';
import React from 'react';
import { Skeleton, Text, type TextSize } from '@/components/ui';

interface ProjectCellProps {
  value?: unknown;
  truncate?: boolean;
  size?: TextSize;
  render?: () => React.ReactNode;
  underlinedLink?: boolean;
  href?: string;
  asLink?: 'next' | 'anchor';
  target?: string;
  onClick?: (e: React.MouseEvent) => void;
  endSlot?: React.ReactNode;
}

function ProjectCell({
  value,
  truncate = true,
  size = '2xsmall',
  render,
  underlinedLink,
  href,
  asLink = 'next',
  target,
  onClick,
  endSlot,
}: ProjectCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  const displayValue =
    typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint'
      ? String(value)
      : '';

  // Determine icon based on href or onClick
  const hasLink = !!href;
  const hasClickHandler = !!onClick;
  const showIcon = underlinedLink && (hasLink || hasClickHandler);

  const textContent = (
    <>
      {displayValue}{' '}
      {showIcon &&
        (hasClickHandler && !hasLink ? (
          <IconArrowUpRight className='underlinedLinkIcon' />
        ) : (
          <IconArrowRight className='underlinedLinkIcon' />
        ))}
    </>
  );

  const endSlotElement = endSlot ? (
    <span style={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center' }}>{endSlot}</span>
  ) : null;

  // Layout: truncate only the text, never the endSlot (similar to FileNameCell)
  const content = (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--space-2)',
        minWidth: 0,
        width: truncate ? '100%' : undefined,
      }}
    >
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
        title={truncate ? displayValue : undefined}
      >
        <Text as='span' size={size} weight='medium' style={{ display: 'inline' }}>
          {textContent}
        </Text>
      </span>
      {endSlotElement}
    </span>
  );

  // Handle link click
  const handleLinkClick = (e: React.MouseEvent) => {
    if (onClick) {
      onClick(e);
    }
    e.stopPropagation();
  };

  // Common props for link/clickable elements
  const linkProps = {
    className: clsx('data-cell__project', underlinedLink && 'data-cell--underlined-link'),
    onClick: handleLinkClick,
    style: { cursor: 'pointer' },
  };

  // Common props for non-link elements
  const staticProps = {
    className: clsx('data-cell__project', underlinedLink && 'data-cell--underlined-link'),
  };

  // Link version
  if (href) {
    if (asLink === 'next') {
      return (
        <Link
          href={href}
          {...linkProps}
          style={{
            ...linkProps.style,
            display: truncate ? 'block' : 'inline',
            width: truncate ? '100%' : undefined,
            minWidth: 0,
          }}
          title={truncate ? displayValue : undefined}
        >
          {content}
        </Link>
      );
    }

    return (
      <a
        href={href}
        target={target}
        rel={target === '_blank' ? 'noopener noreferrer' : undefined}
        {...linkProps}
        style={{
          ...linkProps.style,
          display: truncate ? 'block' : 'inline',
          width: truncate ? '100%' : undefined,
          minWidth: 0,
        }}
        title={truncate ? displayValue : undefined}
      >
        {content}
      </a>
    );
  }

  // Clickable without href (only when underlinedLink is enabled, matching previous behavior)
  if (onClick && underlinedLink) {
    return (
      <span
        {...linkProps}
        style={{
          ...linkProps.style,
          display: truncate ? 'block' : 'inline',
          width: truncate ? '100%' : undefined,
          minWidth: 0,
        }}
        title={truncate ? displayValue : undefined}
      >
        {content}
      </span>
    );
  }

  // Static version
  return (
    <span
      {...staticProps}
      style={{
        display: truncate ? 'block' : 'inline',
        width: truncate ? '100%' : undefined,
        minWidth: 0,
      }}
      title={truncate ? displayValue : undefined}
    >
      {content}
    </span>
  );
}

export function ProjectCellSkeleton() {
  return <Skeleton style={{ width: '200px', height: '16px', borderRadius: '4px' }} />;
}

export default ProjectCell;
