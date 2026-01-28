'use client';

import clsx from 'clsx';
import React from 'react';
import { Box, Flex, Grid } from '@/components/ui';

export type RowComponent = 'box' | 'flex' | 'grid';
export type RowSize = 'none' | 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge' | 'xxlarge';

interface RowProps extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Base component for Row: 'box', 'flex', or 'grid'.
   * Default: 'flex'
   */
  component?: RowComponent;
  /**
   * Semantic gap/margin size between elements.
   * Default: 'none'
   */
  size?: RowSize;
  /**
   * Render as a different element.
   */
  asChild?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const sizeClassMap: Record<RowSize, string> = {
  none: '',
  xsmall: 'row_size--xsmall',
  small: 'row_size--small',
  medium: 'row_size--medium',
  large: 'row_size--large',
  xlarge: 'row_size--xlarge',
  xxlarge: 'row_size--xxlarge',
};

const componentMap = {
  box: Box,
  flex: Flex,
  grid: Grid,
};

const Row: React.FC<RowProps> = ({
  children,
  className,
  component = 'flex',
  size = 'none',
  asChild,
  ...rest
}) => {
  const Component = componentMap[component] || Flex;
  return (
    <Component className={clsx('row', sizeClassMap[size], className)} asChild={asChild} {...rest}>
      {children}
    </Component>
  );
};

export { Row };
