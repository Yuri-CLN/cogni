import { Container as RadixContainer } from '@radix-ui/themes';
import clsx from 'clsx';
import React from 'react';

export type ContainerSize =
  | 'none'
  | 'expand'
  | '3xsmall'
  | '2xsmall'
  | 'xsmall'
  | 'small'
  | 'medium'
  | 'default'
  | 'large'
  | 'xlarge'
  | '2xlarge'
  | '3xlarge'
  // Radix Themes numeric sizes (used in some call sites)
  | '1'
  | '2'
  | '3'
  | '4';

export type ContainerPadding =
  | 'none'
  | '3xsmall'
  | '2xsmall'
  | 'xsmall'
  | 'small'
  | 'medium'
  | 'default'
  | 'large'
  | 'xlarge'
  | '2xlarge'
  | '3xlarge';

interface CustomContainerProps {
  /**
   * Semantic max-width for the container.
   * Default: 'large'
   */
  size?: ContainerSize;
  /**
   * Horizontal padding (left/right) for the container.
   * Default: 'default'
   */
  padding?: ContainerPadding;
}

// Pass all other props to RadixContainer
export type ContainerProps = CustomContainerProps &
  Omit<React.ComponentPropsWithoutRef<typeof RadixContainer>, 'size'>;

const sizeClassMap: Record<ContainerSize, string> = {
  none: 'container_size--none',
  expand: 'container_size--expand',
  '3xsmall': 'container_size--3xsmall',
  '2xsmall': 'container_size--2xsmall',
  xsmall: 'container_size--xsmall',
  small: 'container_size--small',
  medium: 'container_size--medium',
  default: 'container_size--default',
  large: 'container_size--large',
  xlarge: 'container_size--xlarge',
  '2xlarge': 'container_size--2xlarge',
  '3xlarge': 'container_size--3xlarge',
  // Map Radix numeric sizes to closest semantic sizes
  '1': 'container_size--small',
  '2': 'container_size--medium',
  '3': 'container_size--large',
  '4': 'container_size--xlarge',
};

const paddingClassMap: Record<ContainerPadding, string> = {
  none: 'container_padding--none',
  '3xsmall': 'container_padding--3xsmall',
  '2xsmall': 'container_padding--2xsmall',
  xsmall: 'container_padding--xsmall',
  small: 'container_padding--small',
  medium: 'container_padding--medium',
  default: 'container_padding--default',
  large: 'container_padding--large',
  xlarge: 'container_padding--xlarge',
  '2xlarge': 'container_padding--2xlarge',
  '3xlarge': 'container_padding--3xlarge',
};

const Container: React.FC<ContainerProps> = ({
  children,
  className,
  size = 'large',
  padding = 'default',
  asChild,
  ...rest
}) => {
  // For none: remove max-width and padding
  // For expand: remove max-width, padding is managed separately
  const isNone = size === 'none';
  const isExpand = size === 'expand';
  return (
    <RadixContainer
      className={clsx(
        'container',
        sizeClassMap[size],
        isNone || isExpand ? null : paddingClassMap[padding],
        isNone && paddingClassMap['none'],
        className,
      )}
      asChild={asChild}
      {...rest}
    >
      {children}
    </RadixContainer>
  );
};

export { Container };
