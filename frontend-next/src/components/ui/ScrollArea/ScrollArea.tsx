'use client';

import { ScrollArea as ThemeScrollArea } from '@radix-ui/themes';
import type { CSSProperties, FC, ReactNode } from 'react';

export interface ScrollAreaProps {
  children: ReactNode;
  style?: CSSProperties;
  className?: string;
  scrollbars?: 'horizontal' | 'vertical' | 'both' | undefined;
  type?: 'auto' | 'always' | 'scroll' | 'hover';
  /**
   * Whether to wrap children in a div with className 'scroll-area__content'.
   * Default is false (children passed directly to ThemeScrollArea, as in example-app).
   * Set to true only if you need the wrapper for backward compatibility with existing styles.
   */
  wrapContent?: boolean;
}

export const ScrollArea: FC<ScrollAreaProps> = ({
  children,
  style,
  className,
  scrollbars = 'both',
  type = 'auto',
  wrapContent = false,
  ...rest
}) => {
  return (
    <ThemeScrollArea
      type={type}
      scrollbars={scrollbars}
      style={{ width: '100%', height: '100%', ...style }}
      className={className}
      {...rest}
    >
      {wrapContent ? <div className='scroll-area__content'>{children}</div> : children}
    </ThemeScrollArea>
  );
};
