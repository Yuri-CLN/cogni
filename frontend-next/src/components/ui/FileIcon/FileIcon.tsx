'use client';

import { IconFolder } from '@tabler/icons-react';
import clsx from 'clsx';
import React from 'react';
import { FileFormatIcon, type FileFormatIconSize } from '@/components/ui';

type FileType =
  | 'pdf'
  | 'doc'
  | 'xls'
  | 'txt'
  | 'image'
  | 'video'
  | 'audio'
  | 'archive'
  | 'code'
  | 'default';

interface FileIconProps {
  type?: 'folder' | 'file';
  fileType?: FileType;
  className?: string;
  size?: 'small' | 'medium' | 'large';
  onClick?: () => void;
  style?: React.CSSProperties;
  useLegacyIcon?: boolean; // If true, use old icon logic; if false (default), use FileFormatIcon
}

const getFileIconColor = (type: FileType): string => {
  switch (type) {
    case 'pdf':
      return '#FF4B4B';
    case 'doc':
      return '#4285F4';
    case 'xls':
      return '#0F9D58';
    case 'txt':
      return '#757575';
    case 'image':
      return '#9C27B0';
    case 'video':
      return '#F4B400';
    case 'audio':
      return '#DB4437';
    case 'archive':
      return '#795548';
    case 'code':
      return '#607D8B';
    default:
      return '#9E9E9E';
  }
};

// Map FileType to fileName for FileFormatIcon
const mapFileTypeToFileName = (fileType: FileType): string => {
  switch (fileType) {
    case 'pdf':
      return 'file.pdf';
    case 'doc':
      return 'file.doc';
    case 'xls':
      return 'file.xls';
    case 'txt':
      return 'file.txt';
    case 'image':
      return 'file.png';
    case 'video':
      return 'file.mp4';
    case 'audio':
      return 'file.mp3';
    case 'archive':
      return 'file.zip';
    case 'code':
      return 'file.js';
    case 'default':
    default:
      return 'file';
  }
};

// Map FileIcon size to FileFormatIcon size
const mapSizeToFileFormatIconSize = (size: 'small' | 'medium' | 'large'): FileFormatIconSize => {
  switch (size) {
    case 'small':
      return 'small';
    case 'medium':
      return 'medium';
    case 'large':
      return 'large';
    default:
      return 'medium';
  }
};

const getFileIcon = (type: FileType) => {
  const color = getFileIconColor(type);

  return (
    <svg width='24' height='24' viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'>
      <path
        d='M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z'
        stroke={color}
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <path
        d='M14 2V8H20'
        stroke={color}
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <path
        d='M16 13H8'
        stroke={color}
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <path
        d='M16 17H8'
        stroke={color}
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <path
        d='M10 9H9H8'
        stroke={color}
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  );
};

export const FileIcon: React.FC<FileIconProps> = ({
  type = 'file',
  fileType = 'default',
  className,
  size = 'medium',
  onClick,
  style,
  useLegacyIcon = false,
}) => {
  const baseClass = 'file-icon';
  const sizeClass = `${baseClass}_size--${size}`;
  const typeClass =
    type === 'folder' ? `${baseClass}__folder` : `${baseClass}__file_type--${fileType}`;

  // Folders always use legacy icon (IconFolder)
  if (type === 'folder') {
    return (
      <div
        className={clsx(baseClass, sizeClass, typeClass, className)}
        onClick={onClick}
        style={style}
      >
        <IconFolder className='file-icon__folder-icon' />
      </div>
    );
  }

  // Legacy icon mode - use old logic
  if (useLegacyIcon) {
    return (
      <div
        className={clsx(baseClass, sizeClass, typeClass, className)}
        onClick={onClick}
        style={style}
      >
        {getFileIcon(fileType)}
      </div>
    );
  }

  // Default mode - use FileFormatIcon
  const fileName = mapFileTypeToFileName(fileType);
  const fileFormatIconSize = mapSizeToFileFormatIconSize(size);

  return (
    <div
      className={clsx(baseClass, sizeClass, typeClass, className)}
      onClick={onClick}
      style={style}
    >
      <FileFormatIcon fileName={fileName} size={fileFormatIconSize} />
    </div>
  );
};
