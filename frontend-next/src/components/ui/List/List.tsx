import clsx from 'clsx';
import React, { type ElementType, type ReactNode } from 'react';

export type ListProps = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  dense?: boolean;
  divided?: boolean;
  [key: string]: unknown;
};

/**
 * Universal List wrapper for navigation, menus, etc.
 */
export const List = ({
  as: Component = 'ul',
  children,
  className,
  dense = false,
  divided = false,
  ...rest
}: ListProps) => {
  return (
    <Component
      className={clsx('list', dense && 'list_dense', divided && 'list_divided', className)}
      {...rest}
    >
      {children}
    </Component>
  );
};

export default List;
