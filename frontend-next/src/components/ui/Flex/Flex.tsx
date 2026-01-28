'use client';

import { Flex as RadixFlex } from '@radix-ui/themes';
import type { ComponentPropsWithoutRef } from 'react';
import { forwardRef } from 'react';

/**
 * Flex component - wrapper around Radix UI Flex
 * Provides all functionality of the original component while allowing
 * for centralized customization and future extensions.
 */
type RadixFlexProps = ComponentPropsWithoutRef<typeof RadixFlex>;

export type FlexProps = Omit<RadixFlexProps, 'justify'> & {
  /**
   * Radix uses 'between', but code often uses CSS-like 'space-between'.
   * Support it as an alias to reduce TS noise and keep runtime consistent.
   */
  justify?: RadixFlexProps['justify'] | 'space-between' | 'stretch';
  /**
   * Legacy/typo props seen in a few call sites. We accept them for compatibility
   * but intentionally do not forward them to RadixFlex.
   */
  columns?: string | number;
  a?: string;
};

const Flex = forwardRef<HTMLDivElement, FlexProps>((props, ref) => {
  const { justify, columns: _columns, a: _a, ...rest } = props;
  const mappedJustify =
    justify === 'space-between' ? 'between' : justify === 'stretch' ? 'start' : justify;
  return <RadixFlex ref={ref} justify={mappedJustify as RadixFlexProps['justify']} {...rest} />;
});

Flex.displayName = 'Flex';

export { Flex };
