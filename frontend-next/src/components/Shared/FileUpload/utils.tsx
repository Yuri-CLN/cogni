import {
  IconFileCode,
  IconFileText,
  IconFileZip,
  IconLayersLinked,
  IconMusic,
  IconPhoto,
  IconVideo,
} from '@tabler/icons-react';
import { type JSX } from 'react';
import type { TFileItem, TReferenceFile, TUploadedFile } from './types';

export const isUploadedFile = (item: TFileItem): item is TUploadedFile =>
  (item as TUploadedFile).size !== undefined;

export const isReferenceFile = (item: TFileItem): item is TReferenceFile =>
  (item as TReferenceFile).size !== undefined && !(item as TUploadedFile).computingWordCount;

export const getFileIcon = (
  filename: string,
  extension?: string,
  getFileTypeIcon?: (filename: string, size?: number) => JSX.Element,
) => {
  if (getFileTypeIcon) {
    return getFileTypeIcon(filename, 64);
  }

  const ext = extension || filename.split('.').pop()?.toLowerCase() || '';

  switch (ext) {
    case 'docx':
    case 'doc':
    case 'txt':
    case 'rtf':
      return <IconFileText className='file-upload__file-type-icon' />;
    case 'pdf':
      return <IconFileText className='file-upload__file-type-icon' />;
    case 'xlsx':
    case 'xls':
    case 'csv':
      return <IconLayersLinked className='file-upload__file-type-icon' />;
    case 'pptx':
    case 'ppt':
      return <IconLayersLinked className='file-upload__file-type-icon' />;
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'gif':
    case 'bmp':
    case 'svg':
      return <IconPhoto className='file-upload__file-type-icon' />;
    case 'mp4':
    case 'avi':
    case 'mov':
    case 'wmv':
      return <IconVideo className='file-upload__file-type-icon' />;
    case 'mp3':
    case 'wav':
    case 'flac':
      return <IconMusic className='file-upload__file-type-icon' />;
    case 'zip':
    case 'rar':
    case '7z':
      return <IconFileZip className='file-upload__file-type-icon' />;
    case 'html':
    case 'css':
    case 'js':
    case 'json':
    case 'xml':
      return <IconFileCode className='file-upload__file-type-icon' />;
    default:
      return <IconFileText className='file-upload__file-type-icon' />;
  }
};
