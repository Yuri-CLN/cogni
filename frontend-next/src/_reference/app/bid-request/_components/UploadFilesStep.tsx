'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import { StepsChangeButtons } from '@/app/bid-request/_components/StepsChangeButtons';
import { FileUpload } from '@/components/Shared';
import { Card, CardHeader, FileFormatIcon } from '@/components/ui';
import { getFileInfoFromExtension } from '@/components/ui/FileFormatIcon/FileFormatIcon';
import { ACCEPTED_FILE_TYPES } from '@/config/common';
import { fileManager } from '@/services/fileManager';
import { WordCountService } from '@/services/wordCountService';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectBidFiles, selectBidPlaceholders } from '@/store/selectors/bidSelectors';
import { setFiles, setPlaceholders } from '@/store/slices/bidSlice';
import type { IBidFileDetails, IBidPlaceholderDetails } from '@/types/bidTypes';

const schema = z
  .object({
    files: z.array(z.any()),
    placeholders: z.array(z.any()),
  })
  .refine((data) => data.files.length > 0 || data.placeholders.length > 0, {
    message: 'Please upload at least one file or add a placeholder',
    // path: ["files"],
  });

interface FormValues {
  files: IBidFileDetails[];
  placeholders: IBidPlaceholderDetails[];
}

export const UploadFilesStep = () => {
  const dispatch = useAppDispatch();
  const storedFiles = useAppSelector(selectBidFiles);
  const storedPlaceholders = useAppSelector(selectBidPlaceholders);
  const [computingWordCounts, setComputingWordCounts] = useState<Set<string>>(new Set());
  const hasHydrated = useRef(false);
  const lastStoredData = useRef<string>('');

  const { control, setValue, getValues, watch, trigger, handleSubmit, reset } = useForm<FormValues>(
    {
      resolver: zodResolver(schema),
      defaultValues: {
        files: [],
        placeholders: [],
      },
    },
  );

  // Wrapper function to use FileFormatIcon with the expected signature
  const getFileTypeIcon = useCallback((filename: string, _size?: number) => {
    if (!filename) {
      return <FileFormatIcon fileName='file' format='other' color='gray' size='xsmall' />;
    }

    const extension = filename.split('.').pop() || '';
    const fileInfo = getFileInfoFromExtension(extension);

    return (
      <FileFormatIcon
        fileName={filename}
        format={fileInfo?.format}
        color={fileInfo?.color}
        size='xsmall'
      />
    );
  }, []);

  const watchedFiles = watch('files');
  const watchedPlaceholders = watch('placeholders');

  // When store hydrates with data, update the form
  useEffect(() => {
    const storeDataKey = JSON.stringify({ files: storedFiles, placeholders: storedPlaceholders });

    // Initial hydration
    if (!hasHydrated.current && (storedFiles?.length || storedPlaceholders?.length)) {
      console.log('Hydrating form with store data:', {
        files: storedFiles,
        placeholders: storedPlaceholders,
      });
      reset({
        files: storedFiles ?? [],
        placeholders: storedPlaceholders ?? [],
      });
      hasHydrated.current = true;
      lastStoredData.current = storeDataKey;
    }
    // External updates (e.g., from AI chat)
    else if (hasHydrated.current && lastStoredData.current !== storeDataKey) {
      console.log('🔄 Store changed externally (AI update detected), re-syncing form...');
      reset({
        files: storedFiles ?? [],
        placeholders: storedPlaceholders ?? [],
      });
      lastStoredData.current = storeDataKey;
    }
  }, [storedFiles, storedPlaceholders, reset]);

  // Sync form changes back to store (but not initial hydration)
  // This is a one-way sync: form -> store only
  useEffect(() => {
    if (hasHydrated.current) {
      const storeDataKey = JSON.stringify({ files: storedFiles, placeholders: storedPlaceholders });
      const formDataKey = JSON.stringify({
        files: watchedFiles,
        placeholders: watchedPlaceholders,
      });

      // Only update store if form data is different from what's already in store AND last saved
      // This prevents infinite loops from external updates
      if (formDataKey !== storeDataKey && formDataKey !== lastStoredData.current) {
        dispatch(setFiles(watchedFiles));
        dispatch(setPlaceholders(watchedPlaceholders));
        lastStoredData.current = formDataKey;
      }
    }
  }, [dispatch, watchedFiles, watchedPlaceholders, storedFiles, storedPlaceholders]);

  const totalWordCount = [...(watchedFiles || []), ...(watchedPlaceholders || [])].reduce(
    (total, item) => total + (Number(item.word_count) || 0),
    0,
  );

  const {
    fields: fileFields,
    append: appendFile,
    remove: removeFile,
  } = useFieldArray<FormValues, 'files'>({
    control,
    name: 'files',
  });

  const {
    fields: placeholderFields,
    append: appendPlaceholder,
    remove: removePlaceholder,
  } = useFieldArray({
    control,
    name: 'placeholders',
  });

  const handleFilesUpload = useCallback(
    async (selectedFiles: File[]) => {
      const fileEntries = selectedFiles.map((file) => {
        const fileId = fileManager.storeFile(file);
        const extension = file.name.split('.').pop()?.toUpperCase() || '';
        const fileInfo = getFileInfoFromExtension(extension);
        const fileType = fileInfo?.format || 'OTH';

        return {
          id: uuidv4(),
          fileId,
          file,
          name: file.name,
          file_size: file.size,
          file_type: fileType,
          source_language: 'en-US',
          content_type: fileType,
          word_count: 0,
          translation_methodology: {
            code: 'methodology_basic',
            name: 'Single Forward Translation',
          },
          dtp_required: false,
          redaction_required: false,
          ocr_required: false,
          timestamp: Date.now(),
        };
      });

      // @ts-expect-error - fileEntry type doesn't match exactly but works correctly
      fileEntries.forEach((fileEntry) => appendFile(fileEntry));

      for (let i = 0; i < fileEntries.length; i++) {
        const fileEntry = fileEntries[i];
        const file = selectedFiles[i];

        setComputingWordCounts((prev) => new Set([...prev, fileEntry.id]));

        try {
          const result = await WordCountService.countWordsInFile(file);

          if (result.success) {
            const currentFiles = getValues('files');
            const fileIndex = currentFiles.findIndex((f) => f.id === fileEntry.id);

            if (fileIndex !== -1) {
              // Ensure word_count is a number (API might return string from JSON)
              const wordCount =
                typeof result.word_count === 'number'
                  ? result.word_count
                  : Number(result.word_count) || 0;
              setValue(`files.${fileIndex}.word_count`, wordCount, {
                shouldValidate: true,
                shouldDirty: true,
                shouldTouch: true,
              });
              trigger(`files.${fileIndex}.word_count`);
            }
          } else {
            console.error('Word count failed for file:', file.name, result.error);
          }
        } catch (_error) {
          console.error('Error computing word count for file:', file.name, _error);
        } finally {
          setComputingWordCounts((prev) => {
            const newSet = new Set(prev);
            newSet.delete(fileEntry.id);
            return newSet;
          });
        }
      }
    },
    [appendFile, setValue, getValues, trigger],
  );

  const handleAddPlaceholder = useCallback(() => {
    const totalItems = fileFields.length + placeholderFields.length;
    const count = totalItems + 1;
    appendPlaceholder({
      id: uuidv4(),
      name: `file_to_upload${count}`,
      extension: 'docx',
      source_language: 'en-US',
      content_type: 'Other',
      word_count: 0,
      translation_methodology: { code: 'methodology_basic', name: 'Single Forward Translation' },
      dtp_required: false,
      redaction_required: false,
      timestamp: Date.now(),
      is_placeholder: true,
      is_reference: false,
    });
  }, [appendPlaceholder, fileFields, placeholderFields]);

  const handleFileRemove = useCallback(
    (_id: string, index: number) => {
      const currentFiles = getValues('files');
      const fileToRemove = currentFiles[index];

      if (fileToRemove?.fileId) {
        fileManager.removeFile(fileToRemove.fileId);
      }

      removeFile(index);
    },
    [removeFile, getValues],
  );

  const handlePlaceholderRemove = useCallback(
    (_id: string, index: number) => {
      removePlaceholder(index);
    },
    [removePlaceholder],
  );

  const onSubmit = (data: FormValues) => {
    dispatch(setFiles(data.files));
    dispatch(setPlaceholders(data.placeholders));
  };

  const isDisabled = (watchedFiles?.length ?? 0) === 0 && (watchedPlaceholders?.length ?? 0) === 0;

  return (
    <form
      onSubmit={(e) => {
        void handleSubmit(onSubmit)(e);
      }}
      style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}
    >
      <Card className='bid-request__card' variant='classic' style={{ flex: '0 1 auto' }}>
        <CardHeader
          cardTitle='File Upload & Configuration'
          description='Upload files or add placeholders and configure their settings'
        />

        <Controller
          name='files'
          control={control}
          rules={{ required: 'Please upload at least one file or add a placeholder' }}
          render={() => (
            <Card asChild data-testid='bid-request-dropzone' id='bid-request-dropzone'>
              <FileUpload
                uploadedFiles={fileFields.map((f) => ({
                  ...f,
                  name: f.name,
                  size: `${Math.round(f.file_size / 1024)} KB`,
                  computingWordCount: computingWordCounts.has(f.id),
                }))}
                addedPlaceholders={placeholderFields.map((ph) => ({
                  id: ph.id,
                  name: ph.name || '',
                  extension: ph.extension || '',
                  timestamp: ph.timestamp,
                }))}
                acceptedTypes={ACCEPTED_FILE_TYPES}
                onFilesUpload={(files) => {
                  void handleFilesUpload(files);
                }}
                onFileRemove={handleFileRemove}
                onAddPlaceholder={handleAddPlaceholder}
                onPlaceholderRemove={handlePlaceholderRemove}
                extended
                control={control as unknown as import('react-hook-form').Control}
                getFileTypeIcon={getFileTypeIcon}
                totalWordCount={totalWordCount}
              />
            </Card>
          )}
        />
      </Card>
      <StepsChangeButtons
        isDisabled={isDisabled}
        onSubmit={() => {
          void handleSubmit(onSubmit)();
        }}
      />
    </form>
  );
};
