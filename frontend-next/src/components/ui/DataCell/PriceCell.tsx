'use client';

import { IconCurrencyDollar } from '@tabler/icons-react';
import clsx from 'clsx';
import React from 'react';
import { Skeleton, Text } from '@/components/ui';

interface PriceCellProps {
  value?: unknown;
  render?: () => React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
  isHuge?: boolean;
  showIcon?: boolean;
}

function PriceCell({ value, render, style, className, isHuge = false, showIcon }: PriceCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  // Handle value as string (formatted price) or number
  let displayValue = '-';

  if (value !== null && value !== undefined) {
    if (typeof value === 'string') {
      displayValue = value;
    } else if (typeof value === 'number') {
      displayValue =
        value > 0
          ? `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
          : '--,--';
    }
  }

  const baseStyle: React.CSSProperties = {
    // textAlign: 'right',
    width: '100%',
    ...style,
  };

  return (
    <Text
      size={isHuge ? 'large' : '2xsmall'}
      // color={isHuge ? 'success' : undefined}
      weight={isHuge ? 'medium' : undefined}
      className={clsx('data-cell__price', isHuge && 'data-cell__price--huge', className)}
      style={baseStyle}
    >
      {showIcon && (
        <IconCurrencyDollar
          style={{ display: 'inline-block', fontSize: '1.2em', verticalAlign: 'middle' }}
        />
      )}
      {displayValue}
    </Text>
  );
}

export function PriceCellSkeleton() {
  return (
    <Skeleton
      style={{
        width: '80px',
        height: '16px',
        borderRadius: '4px',
        marginLeft: 'auto',
      }}
    />
  );
}

export default PriceCell;
