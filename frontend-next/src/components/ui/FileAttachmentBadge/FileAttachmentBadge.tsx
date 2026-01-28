'use client';

import React from 'react';
import { Badge, type BadgeSize, DataCell, FileFormatIcon } from '@/components/ui';

export interface FileAttachmentBadgeProps {
  fileName: string;
  size?: number;
  isPlaceholder?: boolean;
  badgeSize?: BadgeSize;
  showSize?: boolean;
  mimeType?: string;
  extension?: string;
}

export const FileAttachmentBadge: React.FC<FileAttachmentBadgeProps> = ({
  fileName,
  size,
  isPlaceholder = false,
  badgeSize = 'xsmall',
  showSize = true,
  mimeType,
  extension,
}) => {
  const variant = isPlaceholder ? 'dashed' : 'contained';

  // For placeholder files, use extension to determine icon format
  // Similar to MilestonesList component logic:
  // - First try extension prop, then extract from fileName
  // - For placeholder: use extension as fileName (e.g., ".docx")
  // - For regular files: use full file name
  let iconFileName = fileName;
  if (isPlaceholder) {
    const fileExtension = extension || (fileName.includes('.') ? fileName.split('.').pop() : '');
    iconFileName = fileExtension ? `.${fileExtension}` : fileName;
  }

  return (
    <Badge
      size={badgeSize}
      variant={variant}
      gap='2'
      startIcon={<FileFormatIcon fileName={iconFileName} mimeType={mimeType} size='2xsmall' />}
      endIcon={
        showSize && size !== undefined ? (
          <DataCell color='textSecondary' size='3xsmall' noWrapper type='fileSize' value={size} />
        ) : undefined
      }
    >
      <DataCell
        noWrapper
        type='fileName'
        truncate
        size='inherit'
        showIcon={false}
        value={fileName}
      />
    </Badge>
  );
};
