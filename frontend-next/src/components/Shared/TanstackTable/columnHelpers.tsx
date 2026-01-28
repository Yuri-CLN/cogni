import type { ColumnDef } from '@tanstack/react-table';
import React from 'react';
import { Checkbox, Select, TextField } from '@/components/ui';

export interface ColumnHelpers {
  createCheckboxColumn: <TData>(
    id: string,
    accessor: keyof TData | ((row: TData) => boolean),
    options?: {
      header?: string;
      enableSorting?: boolean;
      onCheckedChange?: (checked: boolean, row: TData) => void;
    },
  ) => ColumnDef<TData>;

  createInputColumn: <TData>(
    id: string,
    accessor: keyof TData | ((row: TData) => string | number),
    options?: {
      header?: string;
      type?: 'text' | 'number' | 'email' | 'password';
      placeholder?: string;
      onValueChange?: (value: string, row: TData) => void;
      disabled?: (row: TData) => boolean;
    },
  ) => ColumnDef<TData>;

  createSelectColumn: <TData>(
    id: string,
    accessor: keyof TData | ((row: TData) => string),
    options?: {
      header?: string;
      options: Array<{ value: string; label: string }>;
      onValueChange?: (value: string, row: TData) => void;
    },
  ) => ColumnDef<TData>;
}

export const columnHelpers: ColumnHelpers = {
  createCheckboxColumn: <TData,>(
    id: string,
    accessor: keyof TData | ((row: TData) => boolean),
    options?: {
      header?: string;
      enableSorting?: boolean;
      onCheckedChange?: (checked: boolean, row: TData) => void;
    },
  ): ColumnDef<TData> => {
    const getValue =
      typeof accessor === 'function' ? accessor : (row: TData) => Boolean(row[accessor]);

    return {
      id,
      header: options?.header || '',
      enableSorting: options?.enableSorting ?? false,
      cell: ({ row }) => {
        const checked = getValue(row.original);
        return (
          <Checkbox
            checked={checked}
            onCheckedChange={(newChecked) => {
              if (options?.onCheckedChange) {
                options.onCheckedChange(Boolean(newChecked), row.original);
              }
            }}
          />
        );
      },
    };
  },

  createInputColumn: <TData,>(
    id: string,
    accessor: keyof TData | ((row: TData) => string | number),
    options?: {
      header?: string;
      type?: 'text' | 'number' | 'email' | 'password';
      placeholder?: string;
      onValueChange?: (value: string, row: TData) => void;
      disabled?: (row: TData) => boolean;
    },
  ): ColumnDef<TData> => {
    const getValue = typeof accessor === 'function' ? accessor : (row: TData) => row[accessor];

    return {
      id,
      header: options?.header || '',
      cell: ({ row }) => {
        const value = String(getValue(row.original) ?? '');
        const isDisabled = options?.disabled ? options.disabled(row.original) : false;

        return (
          <TextField
            type={options?.type || 'text'}
            value={value}
            placeholder={options?.placeholder}
            disabled={isDisabled}
            onChange={(e) => {
              if (options?.onValueChange) {
                options.onValueChange(e.target.value, row.original);
              }
            }}
            className='tanstack-table__column-helper-input'
          />
        );
      },
    };
  },

  createSelectColumn: <TData,>(
    id: string,
    accessor: keyof TData | ((row: TData) => string),
    options?: {
      header?: string;
      options: Array<{ value: string; label: string }>;
      onValueChange?: (value: string, row: TData) => void;
    },
  ): ColumnDef<TData> => {
    const getValue =
      typeof accessor === 'function' ? accessor : (row: TData) => String(row[accessor] ?? '');

    return {
      id,
      header: options?.header || '',
      cell: ({ row }) => {
        const value = getValue(row.original);

        return (
          <Select
            value={value}
            options={options?.options || []}
            onValueChange={(newValue) => {
              if (options?.onValueChange) {
                options.onValueChange(newValue, row.original);
              }
            }}
          />
        );
      },
    };
  },
};
