import clsx from 'clsx';
import React from 'react';

interface DecorativeBoxProps {
  children?: React.ReactNode;
  className?: string;
}

/**
 * DecorativeBox — decorative container for visual area highlighting (for example, for examples in documentation).
 *
 * Example:
 *
 * <DecorativeBox>
 *   <div style={{ minHeight: 80 }} />
 * </DecorativeBox>
 */
const DecorativeBox: React.FC<DecorativeBoxProps> = ({ children, className }) => (
  <div
    className={clsx('decorative-box', className)}
    style={{ minHeight: 32, textAlign: 'center', padding: 8 }}
  >
    {children}
  </div>
);

export { DecorativeBox };
