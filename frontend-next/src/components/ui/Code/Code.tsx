import { Code as RadixCode } from '@radix-ui/themes';
import type { ElementRef } from 'react';
import { forwardRef } from 'react';
import type { RadixCodeProps } from '@/types/radix-ui';

/**
 * Code component - wrapper around Radix UI Code
 * Provides inline code formatting
 */
export type CodeProps = RadixCodeProps;

const Code = forwardRef<ElementRef<typeof RadixCode>, CodeProps>((props, ref) => {
  return <RadixCode ref={ref} {...props} />;
});

Code.displayName = 'Code';

export { Code };
