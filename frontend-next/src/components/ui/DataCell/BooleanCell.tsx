'use client';

import { IconCheck } from '@tabler/icons-react';
import clsx from 'clsx';
import React from 'react';
import { Flex } from '@/components/ui';

interface BooleanCellProps {
  value?: unknown;
  icon?: React.ReactNode;
  render?: () => React.ReactNode;
}

function BooleanCell({ value, icon, render }: BooleanCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  const boolValue = !!value;

  // If icon prop is provided, use it; otherwise use default checkmark
  const displayIcon = icon !== undefined ? icon : boolValue ? <IconCheck size={16} /> : null;

  return (
    <Flex
      align='center'
      justify='center'
      className={clsx('data-cell__boolean', {
        'data-cell__boolean_value_true': boolValue,
        'data-cell__boolean_value_false': !boolValue,
      })}
    >
      {displayIcon}
    </Flex>
  );
}

export function BooleanCellSkeleton() {
  return (
    <Flex align='center' justify='center' style={{ width: '20px', height: '20px' }}>
      <div
        style={{
          width: '16px',
          height: '16px',
          borderRadius: '2px',
          backgroundColor: 'var(--gray-3)',
        }}
      />
    </Flex>
  );
}

export default BooleanCell;
