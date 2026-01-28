'use client';

import { IconMinus, IconPlus } from '@tabler/icons-react';
import { type FC } from 'react';
import { Button, Flex, Text } from '@/components/ui';

export interface MethodologyCounterProps {
  value: number;
  min: number;
  max?: number;
  onChange: (newValue: number) => void;
  disabled?: boolean;
  size?: 'small' | '2xsmall' | 'xsmall';
}

export const MethodologyCounter: FC<MethodologyCounterProps> = ({
  value,
  min,
  max,
  onChange,
  disabled = false,
  size = '2xsmall',
}) => {
  const handleDecrease = () => {
    const newValue = Math.max(min, value - 1);
    onChange(newValue);
  };

  const handleIncrease = () => {
    const newValue = max !== undefined ? Math.min(max, value + 1) : value + 1;
    onChange(newValue);
  };

  const isDecreaseDisabled = disabled || value <= min;
  const isIncreaseDisabled = disabled || (max !== undefined && value >= max);

  return (
    <Flex
      align='center'
      gap='2'
      p='1'
      style={{
        backgroundColor: 'var(--gray-2)',
        borderRadius: '6px',
        border: '1px solid var(--gray-6)',
      }}
    >
      <Button
        type='button'
        size={size === '2xsmall' ? 'xsmall' : size}
        variant='ghost'
        onClick={handleDecrease}
        disabled={isDecreaseDisabled}
        isIconOnly
      >
        <IconMinus />
      </Button>
      <Text
        size='2xsmall'
        weight='medium'
        style={{
          minWidth: '24px',
          textAlign: 'center',
        }}
      >
        {String(value)}
      </Text>
      <Button
        type='button'
        size={size === '2xsmall' ? 'xsmall' : size}
        variant='ghost'
        onClick={handleIncrease}
        disabled={isIncreaseDisabled}
        isIconOnly
      >
        <IconPlus />
      </Button>
    </Flex>
  );
};
