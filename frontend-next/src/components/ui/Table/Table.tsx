'use client';

import clsx from 'clsx';
import React from 'react';
import { ScrollArea } from '@/components/ui';

// Types for Radix UI compatibility
export type ResponsiveSize = 'small' | 'medium' | 'large';
type ResponsiveVariant = 'surface' | 'ghost';
type ResponsiveJustify = 'start' | 'center' | 'end';
type ResponsiveAlign = 'start' | 'center' | 'end' | 'baseline';

// Map size to Radix UI CSS class number
function mapSizeToRadixClass(size: ResponsiveSize): '1' | '2' | '3' {
  switch (size) {
    case 'small':
      return '1';
    case 'medium':
      return '2';
    case 'large':
      return '3';
  }
}

// Base Table Container
export interface TableRootProps {
  children: React.ReactNode;
  columns: string; // CSS grid template columns - required
  className?: string;
  style?: React.CSSProperties;
  scrollType?: 'auto' | 'always' | 'scroll' | 'hover';
  // Radix UI compatible props
  size?: ResponsiveSize;
  variant?: ResponsiveVariant;
  withDividers?: boolean | undefined;
  noScrollArea?: boolean;
}

function TableRoot({
  children,
  columns,
  className,
  style,
  scrollType = 'auto',
  size = 'medium',
  variant = 'ghost',
  withDividers = false,
  noScrollArea = false,
}: TableRootProps) {
  const tableStyle = {
    '--table-columns': columns,
    ...style,
  } as React.CSSProperties;

  const radixSizeClass = mapSizeToRadixClass(size);

  const computedClassName: string = clsx(
    'rt-Table',
    `rt-r-size-${radixSizeClass}`,
    `rt-variant-${variant}`,
    'table-container',
    withDividers && 'table_dividers',
    className,
  );

  if (noScrollArea) {
    return (
      <div className={computedClassName} style={tableStyle}>
        <div className='table'>{children}</div>
      </div>
    );
  }

  return (
    <div className={computedClassName} style={tableStyle}>
      <ScrollArea type={scrollType} style={{ height: '100%' }} className='table-scroll'>
        <div className='table'>{children}</div>
      </ScrollArea>
    </div>
  );
}

// Table Header
export interface TableHeaderProps {
  children: React.ReactNode;
  className?: string;
  sticky?: boolean;
}

function TableHeader({ children, className, sticky = true }: TableHeaderProps) {
  const computedClassName: string = clsx(
    'rt-TableHeader',
    'table__header',
    {
      'table__header_position--sticky': sticky,
    },
    className,
  );

  return <div className={computedClassName}>{children}</div>;
}

// Table Body
export interface TableBodyProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onMouseUp?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onMouseLeave?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

function TableBody({ children, className, style, onMouseUp, onMouseLeave }: TableBodyProps) {
  const computedClassName: string = clsx('rt-TableBody', 'table__body', className);

  return (
    <div
      className={computedClassName}
      style={style}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseLeave}
    >
      {children}
    </div>
  );
}

// Table Row
export interface TableRowProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  // Radix UI compatible props
  align?: ResponsiveAlign;
}

const TableRow = React.forwardRef<HTMLDivElement, TableRowProps>(function TableRow(
  { children, className, onClick, align, style, ...rest }: TableRowProps,
  ref,
) {
  const computedClassName: string = clsx(
    'rt-TableRow',
    'table__row',
    {
      'table__row_state--clickable': !!onClick,
      [`rt-r-ai-${align}`]: align,
    },
    className,
  );

  return (
    <div ref={ref} className={computedClassName} onClick={onClick} style={style} {...rest}>
      {children}
    </div>
  );
});

// Table Cell
export interface TableCellProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  stickyFirst?: boolean;
  style?: React.CSSProperties;
  // Radix UI compatible props
  justify?: ResponsiveJustify;
  width?: string;
  minWidth?: string;
  maxWidth?: string;
}

function TableCell({
  children,
  className,
  stickyFirst = false,
  style,
  justify,
  width,
  minWidth,
  maxWidth,
  ...rest
}: TableCellProps) {
  const cellStyle = {
    width,
    minWidth,
    maxWidth,
    ...style,
  } as React.CSSProperties;

  const computedClassName: string = clsx(
    'rt-TableCell',
    'table__cell',
    {
      'table__cell_position--sticky-first': stickyFirst,
      [`rt-r-jc-${justify}`]: justify,
    },
    className,
  );

  return (
    <div className={computedClassName} style={cellStyle} {...rest}>
      {children}
    </div>
  );
}

// Table Header Cell
export interface TableHeaderCellProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  stickyFirst?: boolean;
  style?: React.CSSProperties;
  // Radix UI compatible props
  justify?: ResponsiveJustify;
  width?: string;
  minWidth?: string;
  maxWidth?: string;
}

function TableHeaderCell({
  children,
  className,
  stickyFirst = false,
  style,
  justify,
  width,
  minWidth,
  maxWidth,
  ...rest
}: TableHeaderCellProps) {
  const cellStyle = {
    width,
    minWidth,
    maxWidth,
    ...style,
  } as React.CSSProperties;

  const computedClassName: string = clsx(
    'rt-TableColumnHeaderCell',
    'table__header-cell',
    {
      'table__header-cell_position--sticky-first': stickyFirst,
      [`rt-r-jc-${justify}`]: justify,
    },
    className,
  );

  return (
    <div className={computedClassName} style={cellStyle} {...rest}>
      {children}
    </div>
  );
}

// Main Table object with sub-components
export const Table = {
  Root: TableRoot,
  Header: TableHeader,
  Body: TableBody,
  Row: TableRow,
  Cell: TableCell,
  HeaderCell: TableHeaderCell,
};

// Export all table components
export { TableRoot, TableHeader, TableBody, TableRow, TableCell, TableHeaderCell };
