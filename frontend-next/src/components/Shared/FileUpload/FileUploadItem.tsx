'use client';

import { IconTypography, IconX } from '@tabler/icons-react';
import { type FC, type JSX } from 'react';
import {
  Controller,
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldValues,
  type UseFormStateReturn,
} from 'react-hook-form';
import type { FileUploadItemProps } from './types';
import { isReferenceFile, isUploadedFile } from './utils';
import { FileUploadMethodology } from '@/components/Shared';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  DataCell,
  FileFormatIcon,
  Flex,
  Grid,
  LanguageSelect,
  Select,
  TextField,
} from '@/components/ui';
import { CONTENT_TYPES, PRESET_LOCALES, SUPPORTED_FILE_EXTENSIONS } from '@/config/common';

export const FileUploadItem: FC<FileUploadItemProps> = ({
  item,
  index,
  type,
  arrayName,
  extended,
  control,
  getFileTypeIcon,
  onFileRemove,
  onPlaceholderRemove,
  onReferenceRemove,
}) => {
  void getFileTypeIcon;
  const isFile = isUploadedFile(item);
  const isReference = isReferenceFile(item);

  const renderController = (
    name: string,
    render: ({
      field,
      fieldState,
      formState,
    }: {
      field: ControllerRenderProps<FieldValues, string>;
      fieldState: ControllerFieldState;
      formState: UseFormStateReturn<FieldValues>;
    }) => JSX.Element,
  ) => <Controller name={name} control={control} render={render} />;

  const handleRemove = () => {
    if (type === 'uploaded') {
      onFileRemove(item.id, index);
    } else if (type === 'placeholder') {
      onPlaceholderRemove?.(item.id, index);
    } else if (type === 'reference') {
      onReferenceRemove?.(item.id, index);
    }
  };

  // Render icon for startSlot
  const renderStartSlot = () => {
    if (isFile || isReference) {
      return <FileFormatIcon fileName={item.name} size='medium' />;
    }
    // For placeholder, use Controller to get extension
    return renderController(`${arrayName}.${index}.extension`, ({ field }) => (
      <FileFormatIcon
        format={String(field.value || '').toUpperCase()}
        fileName={String(field.value || '')}
        size='medium'
      />
    ));
  };

  // Render cardTitle
  const renderCardTitle = () => {
    if (isFile || isReference) {
      return (
        <DataCell
          type='fileName'
          value={item.name}
          filename={item.name}
          showIcon={false}
          noWrapper
        />
      );
    }
    // For placeholder, use TextField and extension Select together
    return (
      <Grid gap='3' align='center' style={{ gridTemplateColumns: '50% auto', width: '100%' }}>
        {renderController(`${arrayName}.${index}.name`, ({ field }) => (
          <TextField
            data-testid={`file-name-${index}`}
            placeholder='Enter file name'
            size='medium'
            variant='surface'
            value={String(field.value || '')}
            onChange={field.onChange}
            className='file-upload__placeholder-name-field'
          />
        ))}
        {renderController(`${arrayName}.${index}.extension`, ({ field }) => (
          <Select
            data-testid={`file-extension-${index}`}
            options={SUPPORTED_FILE_EXTENSIONS.map((ext) => ({
              value: ext.toLowerCase(),
              label: ext,
            }))}
            size='medium'
            variant='surface'
            value={String(field.value || '')}
            onValueChange={field.onChange}
            className='bid-request__select file-upload__placeholder-type-selector'
          />
        ))}
      </Grid>
    );
  };

  // Render description
  const renderDescription = () => {
    if (isFile || isReference) {
      return <DataCell type='message' value={item.size} noWrapper />;
    }
    // For placeholder, show extension dropdown in children instead
    return null;
  };

  // Render extended form content
  const renderExtendedForm = () => {
    if (!extended || type === 'reference' || !control) {
      return null;
    }

    return (
      <Flex
        direction='column'
        gap='3'
        className='file-upload__extended-form'
        style={{ marginLeft: 'calc(var(--space-7) + var(--space-3)' }}
      >
        <Grid
          columns='4'
          gap='3'
          // style={{ alignItems: 'end' }}
          style={{ gridTemplateColumns: '2fr 1fr 1fr', width: '100%' }}
        >
          {renderController(`${arrayName}.${index}.source_language`, ({ field }) => (
            <LanguageSelect
              data-testid={`source-language-${index}`}
              label='Source Language'
              required
              size='medium'
              variant='surface'
              value={String(field.value || 'en-US')}
              onValueChange={field.onChange}
              className='bid-request__select'
              filterByCodes={Object.keys(PRESET_LOCALES)}
              chipVariant='surface'
            />
          ))}

          {renderController(`${arrayName}.${index}.content_type`, ({ field }) => (
            <Select
              data-testid={`content-type-${index}`}
              label='Content Type'
              options={CONTENT_TYPES.map((c) => ({ value: c, label: c }))}
              size='medium'
              variant='surface'
              value={String(field.value || 'Other')}
              onValueChange={field.onChange}
              className='bid-request__select'
            />
          ))}

          {renderController(`${arrayName}.${index}.word_count`, ({ field }) => {
            const isComputing = isFile && item.computingWordCount;
            return (
              <TextField
                data-testid={`word-count-${index}`}
                startSlot={<IconTypography />}
                label='Word Count'
                placeholder={isComputing ? 'Computing...' : '0'}
                size='medium'
                variant='surface'
                type='number'
                value={field.value != null ? Number(field.value) : ''}
                onChange={field.onChange}
                disabled={isComputing}
              />
            );
          })}
        </Grid>

        {/* Methodology in its own full-width row */}
        <FileUploadMethodology arrayName={arrayName} index={index} control={control} />
      </Flex>
    );
  };

  return (
    <Card size={type === 'reference' ? 'small' : 'small'} variant='contained' color='secondary'>
      <CardHeader
        align={type === 'reference' ? 'center' : 'start'}
        startSlot={renderStartSlot()}
        cardTitle={renderCardTitle()}
        description={renderDescription()}
        endSlot={
          <Button
            data-testid={`remove-file-${index}`}
            isIconOnly
            variant='text'
            onClick={handleRemove}
            aria-label={`Remove ${type}`}
          >
            <IconX className='file-upload__remove-icon' />
          </Button>
        }
      />
      {type !== 'reference' && (
        <CardContent>
          {/* Extended form content */}
          {renderExtendedForm()}
        </CardContent>
      )}
    </Card>
  );
};
