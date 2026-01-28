'use client';

import { IconArrowDown } from '@tabler/icons-react';
import type { FC } from 'react';
import { FileUploadItem } from './FileUploadItem';
import type { IFileUploadProps, TFileEntry } from './types';
import { FileUploadDropzone } from '@/components/Shared';
import { Badge, Divider, Flex, Heading, Text, VisuallyHidden } from '@/components/ui';

export const FileUpload: FC<IFileUploadProps> = ({
  onFilesUpload,
  uploadedFiles,
  addedPlaceholders = [],
  referenceFiles = [],
  onFileRemove,
  onReferenceRemove,
  onAddPlaceholder,
  onPlaceholderRemove,
  extended,
  headingText,
  descriptionText,
  acceptedTypes,
  control,
  totalWordCount,
  getFileTypeIcon,
  hideSeparator = false,
}) => {
  const allItems: TFileEntry[] = [
    ...uploadedFiles.map((file, index) => ({
      type: 'uploaded' as const,
      item: file,
      index,
      key: `uploaded-${file.id}`,
      timestamp: file.timestamp || 0,
    })),
    ...addedPlaceholders.map((ph, index) => ({
      type: 'placeholder' as const,
      item: ph,
      index,
      key: `placeholder-${ph.id}`,
      timestamp: ph.timestamp || 0,
    })),
    ...referenceFiles.map((rf, index) => ({
      type: 'reference' as const,
      item: rf,
      index,
      key: `reference-${rf.id}`,
      timestamp: rf.timestamp || 0,
    })),
  ].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <Flex direction='column' className='file-upload'>
      <FileUploadDropzone
        onFilesUpload={onFilesUpload}
        onAddPlaceholder={onAddPlaceholder}
        extended={extended}
        headingText={headingText}
        descriptionText={descriptionText}
        acceptedTypes={acceptedTypes}
      />
      <VisuallyHidden>{!hideSeparator && <Divider color='default' my='6' />}</VisuallyHidden>

      {(uploadedFiles.length > 0 || addedPlaceholders.length > 0) && (
        <Flex direction='column' gap='3'>
          <Divider my='6'>
            {/*
            <Badge size='large' endIcon={<IconArrowDown />}>
              Files ({uploadedFiles.length + addedPlaceholders.length})
            </Badge>*/}
          </Divider>
          <Flex justify='between' pb='2'>
            <Heading size='xsmall'>
              Files ({uploadedFiles.length + addedPlaceholders.length})
            </Heading>
            {extended && (totalWordCount ?? 0) > 0 && (
              <Text as='span' size='2xsmall'>
                Total: {totalWordCount?.toLocaleString()} words
              </Text> // TODO: Добавить компонент для форматирования чисел
            )}
          </Flex>

          {allItems.map(({ type, item, index, key }) => {
            const arrayName = type === 'uploaded' ? 'files' : 'placeholders';
            return (
              <FileUploadItem
                key={key}
                item={item}
                index={index}
                type={type}
                arrayName={arrayName}
                extended={extended}
                control={control}
                getFileTypeIcon={getFileTypeIcon}
                onFileRemove={onFileRemove}
                onPlaceholderRemove={onPlaceholderRemove}
                onReferenceRemove={onReferenceRemove}
              />
            );
          })}
        </Flex>
      )}

      {referenceFiles.length > 0 && (
        <>
          <Divider my='4'>
            <Badge size='large' endIcon={<IconArrowDown />}>
              Reference Files ({referenceFiles.length})
            </Badge>
          </Divider>
          <Flex direction='column' className='file-upload__items-heading-wrapper' gap='2'>
            <VisuallyHidden>
              <Heading size='xsmall' className='file-upload__items-heading'>
                Reference Files ({referenceFiles.length})
              </Heading>
            </VisuallyHidden>
            {referenceFiles.map((item, index) => (
              <FileUploadItem
                key={`reference-${item.id}`}
                item={item}
                index={index}
                type='reference'
                arrayName='referenceFiles'
                extended={extended}
                control={control}
                getFileTypeIcon={getFileTypeIcon}
                onFileRemove={onFileRemove}
                onPlaceholderRemove={onPlaceholderRemove}
                onReferenceRemove={onReferenceRemove}
              />
            ))}
          </Flex>
        </>
      )}
    </Flex>
  );
};
