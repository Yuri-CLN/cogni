'use client';

import type { ColumnDef } from '@tanstack/react-table';
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { IconCopy, IconDots, IconDownload, IconFile } from '@tabler/icons-react';
import { useCallback, useMemo, useState } from 'react';
import { Table } from '@/components/Shared';
import { DataCell } from '@/components/ui';
import { useAppData } from '@/context/AppDataContext';
import type { File } from '@/types/AppData';

const FilesTable = () => {
  const { files, projects } = useAppData();
  const [searchQuery, setSearchQuery] = useState('');

  // Function to get project name
  const getProjectName = useCallback(
    (projectId: string | null) => {
      if (!projectId) return 'No project';
      const project = projects.find((p) => p.id === projectId);
      return project?.name || 'Unknown project';
    },
    [projects],
  );

  // Function to format file size
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Function to get file icon by extension
  const getFileIcon = () => {
    return <IconFile />;
  };

  const columns = useMemo<ColumnDef<File>[]>(
    () => [
      {
        id: 'checkbox',
        header: () => <input type='checkbox' />,
        enableSorting: false,
        cell: () => <DataCell type='custom' value={<input type='checkbox' />} />,
      },
      {
        accessorKey: 'name',
        header: 'Name / Project',
        enableSorting: true,
        cell: ({ row }) => {
          const file = row.original;
          return (
            <DataCell
              type='custom'
              value={
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {getFileIcon()}
                  <div>
                    <div style={{ fontWeight: 500 }}>{file.name}</div>
                    <div style={{ fontSize: '0.875rem', color: '#666' }}>
                      {getProjectName(file.projectId)}
                    </div>
                  </div>
                </div>
              }
            />
          );
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        enableSorting: true,
        cell: ({ row }) => {
          const file = row.original;
          return <DataCell type='badge' value={file.status} variant={file.status.toLowerCase()} />;
        },
      },
      {
        accessorKey: 'size',
        header: 'Size',
        enableSorting: true,
        cell: ({ row }) => {
          const file = row.original;
          return <DataCell type='text' value={formatFileSize(file.size)} />;
        },
      },
      {
        accessorKey: 'extension',
        header: 'Type',
        enableSorting: true,
        cell: ({ row }) => {
          const file = row.original;
          return (
            <DataCell
              type='custom'
              value={
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {getFileIcon()}
                  <span>{file.extension.toUpperCase()}</span>
                </div>
              }
            />
          );
        },
      },
      {
        accessorKey: 'updatedAt',
        header: 'Last modified at',
        enableSorting: true,
        cell: ({ row }) => {
          const file = row.original;
          return <DataCell type='date' value={new Date(file.updatedAt)} />;
        },
      },
      {
        accessorKey: 'tags',
        header: 'Tags',
        enableSorting: false,
        cell: ({ row }) => {
          const file = row.original;
          return (
            <DataCell
              type='custom'
              value={
                <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                  {file.tags.map((tag, index) => (
                    <span
                      key={index}
                      style={{
                        padding: '2px 6px',
                        backgroundColor: '#f0f0f0',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              }
            />
          );
        },
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        cell: ({ row }) => {
          const file = row.original;
          return (
            <DataCell
              type='actions'
              actions={[
                {
                  label: 'Copy',
                  onClick: () => console.log('Copy file', file.id),
                  icon: <IconCopy />,
                },
                {
                  label: 'Download',
                  onClick: () => console.log('Download file', file.id),
                  icon: <IconDownload />,
                },
                {
                  label: 'More',
                  onClick: () => console.log('More actions', file.id),
                  icon: <IconDots />,
                },
              ]}
            />
          );
        },
      },
    ],
    [getProjectName],
  );

  const externalFilter = useCallback(
    (row: File) => {
      if (!searchQuery) return true;

      const q = searchQuery.toLowerCase();
      const matchesFileName = row.name.toLowerCase().includes(q);
      if (matchesFileName) return true;

      const projectName = row.projectId
        ? projects.find((p) => p.id === row.projectId)?.name
        : undefined;
      return projectName ? projectName.toLowerCase().includes(q) : false;
    },
    [searchQuery, projects],
  );

  const table = useReactTable({
    data: files,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    enableSorting: true,
    initialState: {
      pagination: {
        pageSize: 12,
      },
    },
  });

  return (
    <div className='files-table'>
      {/* Search */}
      <div style={{ marginBottom: 16 }}>
        <input
          type='text'
          placeholder='Search your files...'
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className='file-table__search'
          style={{
            width: '100%',
            padding: '12px 16px',
            borderRadius: 8,
            border: '1px solid #ececf3',
            fontSize: '1rem',
          }}
        />
      </div>

      {/* Files table */}
      <Table<File>
        table={table}
        data={files}
        columns={columns}
        gridColumns='auto 1fr auto auto auto auto auto auto'
        enablePagination={true}
        pageSize={12}
        showPageSizeSelector={true}
        pageSizeOptions={[12, 24, 48, 96]}
        externalFilter={externalFilter}
      />
    </div>
  );
};

export default FilesTable;
