'use client';

import { forwardRef } from 'react';
import type { ButtonProps } from '@/components/ui';
import { Button } from '@/components/ui';

/**
 * IconButton component - shortcut wrapper around Button with isIconOnly=true
 * Provides all functionality of Button while ensuring it's always icon-only
 */
export type IconButtonProps = Omit<ButtonProps, 'isIconOnly' | 'children'> & {
  'aria-label': string; // Required for accessibility
  children?: ButtonProps['children'];
};

const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>((props, ref) => {
  const { 'aria-label': ariaLabel, children, ...rest } = props;

  return (
    <Button ref={ref} isIconOnly aria-label={ariaLabel} {...rest}>
      {children}
    </Button>
  );
});

IconButton.displayName = 'IconButton';

export { IconButton };
