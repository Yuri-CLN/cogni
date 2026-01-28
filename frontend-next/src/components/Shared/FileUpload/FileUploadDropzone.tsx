'use client';

import clsx from 'clsx';
import { IconFolderOpen, IconPlus, IconUpload } from '@tabler/icons-react';
import { type FC, type MouseEvent, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import type { FileUploadDropzoneProps } from './types';
import { Button, EmptyContent, Flex } from '@/components/ui';

export const FileUploadDropzone: FC<FileUploadDropzoneProps> = ({
  onFilesUpload,
  onAddPlaceholder,
  extended,
  headingText,
  descriptionText,
  acceptedTypes,
  size = 'medium',
}) => {
  const hiddenInputRef = useRef<HTMLInputElement | null>(null);

  const acceptConfig = acceptedTypes
    ? Array.isArray(acceptedTypes)
      ? undefined
      : Object.fromEntries(
          Object.entries(acceptedTypes).map(([, value]) =>
            Array.isArray(value) ? [String(value[0]), value.slice(1)] : [String(value), []],
          ),
        )
    : undefined;

  const inputAccept = acceptedTypes
    ? Array.isArray(acceptedTypes)
      ? acceptedTypes.join(',')
      : Object.values(acceptedTypes)
          .flatMap((v) => (Array.isArray(v) ? v : [String(v)]))
          .join(',')
    : undefined;

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: onFilesUpload,
    accept: acceptConfig,
  });

  const handleBrowseClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (hiddenInputRef.current) {
      hiddenInputRef.current.value = '';
      hiddenInputRef.current.click();
    }
  };

  const handlePlaceholderClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onAddPlaceholder?.();
  };

  const titleText = isDragActive
    ? 'Drop the files here...'
    : headingText || 'Drop files here or click to upload';

  const description =
    descriptionText || 'Supports: DOCX, XLSX, PPTX, PDF, INDD, TXT, XML, JSON, HTML';

  return (
    <>
      <div
        {...getRootProps()}
        className={clsx('file-upload__dropzone', isDragActive && 'file-upload__dropzone--dragging')}
      >
        <input {...getInputProps()} />
        <EmptyContent
          icon={<IconUpload />}
          title={titleText}
          description={description}
          withIconBox
          disableAnimation={isDragActive}
          // variant='outlined'
          size={size}
          className='file-upload__empty-content'
        >
          <Flex
            className='file-upload__actions'
            align='center'
            gap='3'
            wrap='wrap'
            justify='center'
          >
            <Button
              data-testid='browse-files-button'
              className='file-upload__button'
              variant='soft'
              startIcon={<IconPlus />}
              size='small'
              onClick={handleBrowseClick}
            >
              Browse Files
            </Button>
            {extended && (
              <>
                <span>or</span>
                <Button
                  data-testid='add-placeholder-button'
                  className='file-upload__button'
                  variant='soft'
                  startIcon={<IconFolderOpen />}
                  size='small'
                  onClick={handlePlaceholderClick}
                >
                  Add a placeholder
                </Button>
              </>
            )}
          </Flex>
        </EmptyContent>
      </div>

      <input
        type='file'
        style={{ display: 'none' }}
        ref={hiddenInputRef}
        accept={inputAccept}
        multiple
        onChange={(e) =>
          e.target.files && e.target.files.length > 0 && onFilesUpload(Array.from(e.target.files))
        }
      />
    </>
  );
};
