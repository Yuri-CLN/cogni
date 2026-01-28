'use client';

import React from 'react';
import { Tooltip } from '@/components/ui';

interface FilePathCellProps {
  path?: string;
  maxLength?: number;
  value?: unknown;
  render?: () => React.ReactNode;
}

// Truncate helper
function truncateMiddle(str: string, maxLength: number) {
  if (!str || str.length <= maxLength) return str;
  const keep = Math.floor((maxLength - 3) / 2);
  return str.slice(0, keep) + '...' + str.slice(-keep);
}

const FilePathCell: React.FC<FilePathCellProps> = ({ path, maxLength = 32, value, render }) => {
  if (render) {
    return <>{render()}</>;
  }

  const displayPath = path || (value as string) || '';

  if (!displayPath || displayPath === 'N/A') {
    return (
      <Tooltip content='Path is available only when uploading a folder'>
        <span style={{ color: '#aaa', cursor: 'help' }}>N/A</span>
      </Tooltip>
    );
  }
  return (
    <Tooltip content={displayPath}>
      <span
        style={{
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          textOverflow: 'ellipsis',
          overflow: 'hidden',
          maxWidth: maxLength * 0.6 + 'em',
          display: 'inline-block',
          verticalAlign: 'middle',
        }}
      >
        {truncateMiddle(displayPath, maxLength)}
      </span>
    </Tooltip>
  );
};

export default FilePathCell;
