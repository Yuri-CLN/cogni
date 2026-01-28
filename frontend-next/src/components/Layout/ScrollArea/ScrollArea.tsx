import { ScrollArea as ThemeScrollArea } from '@radix-ui/themes';
import type { CSSProperties, FC, ReactNode } from 'react';

export interface ScrollAreaProps {
  children: ReactNode;
  style?: CSSProperties;
  className?: string;
  type?: 'auto' | 'always' | 'scroll' | 'hover';
}

export const ScrollArea: FC<ScrollAreaProps> = ({ children, style, className, type = 'auto' }) => {
  return (
    <ThemeScrollArea
      type={type}
      style={{ width: '100%', height: '100%', ...style }}
      className={className}
    >
      <div className='scroll-area__content'>{children}</div>
    </ThemeScrollArea>
  );
};
