'use client';

import React, { useEffect, useState } from 'react';
import { CheckListItem } from '@/components/Features/CreateAssignmentModal/_components/CheckListItem';
import {
  Button,
  Callout,
  CardContent,
  CardFooter,
  DataCell,
  FileFormatIcon,
  Flex,
  Hint,
  Label,
  Text,
} from '@/components/ui';

interface CommentAttachment {
  id: number;
  file_name: string;
  content_type: string;
  content_url: string;
  size: number;
  created_at?: string;
  parent_id?: number;
  parent_type?: 'project' | 'assignment';
}

interface DataETLFormProps {
  allRelevantAttachments: CommentAttachment[];
  loadingFiles: boolean;
  localeOptions: Array<{
    value: string;
    label: string;
  }>;
  nLocalesLoading: boolean;
  projectTargetLanguages?: string[];
  projectId: string;
  value?: {
    selectedFiles?: string[];
  };
  onChange?: (data: { selectedFiles: string[] }) => void;
  onSubmit: (data: Record<string, unknown>) => void;
  onCancel: () => void;
}

function FileAttachmentMetaSecondary({
  id,
  bytes,
  createdAt,
}: {
  id: number | string;
  bytes: number;
  createdAt?: string;
}) {
  const Separator = () => (
    <Text size='3xsmall' color='textSecondary'>
      ·
    </Text>
  );

  return (
    <Flex gap='2' align='center' wrap='wrap'>
      <DataCell type='id' value={id} noWrapper />

      <Separator />

      <Flex gap='1' align='center' wrap='nowrap'>
        <Text size='3xsmall' color='textSecondary'>
          Size:
        </Text>
        <Text size='3xsmall' as='span'>
          <DataCell type='fileSize' size='3xsmall' bytes={bytes} noWrapper />
        </Text>
      </Flex>

      {createdAt ? (
        <>
          <Separator />
          <Flex gap='1' align='center' wrap='nowrap'>
            <Text size='3xsmall' color='textSecondary'>
              Created:
            </Text>
            <DataCell
              type='datetime'
              value={createdAt}
              relative={false}
              disableHoverCard
              noWrapper
              size='3xsmall'
            />
          </Flex>
        </>
      ) : null}
    </Flex>
  );
}

export const DataETLForm: React.FC<DataETLFormProps> = ({
  allRelevantAttachments,
  // loadingFiles,
  // localeOptions,
  // nLocalesLoading,
  // projectTargetLanguages = [],
  projectId,
  value,
  onChange,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    selectedFiles: (value?.selectedFiles as string[]) || [],
  });

  // Sync with external value changes
  useEffect(() => {
    if (value) {
      setFormData((prev) => {
        const newData = {
          selectedFiles: (value.selectedFiles as string[]) || [],
        };
        // Only update if the values are actually different to avoid unnecessary re-renders
        if (JSON.stringify(prev.selectedFiles) !== JSON.stringify(newData.selectedFiles)) {
          console.log('🔄 DataETLForm: Syncing with external value:', newData);
          return newData;
        }
        return prev;
      });
    }
  }, [value]);

  const handleInputChange = (field: string, value: string | boolean | string[]) => {
    const newFormData = { ...formData, [field]: value };
    setFormData(newFormData);

    // Notify parent component of changes
    if (onChange) {
      onChange(newFormData);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    console.log('🔍 DATA ETL FORM: Selected files:', formData.selectedFiles);
    console.log('🔍 DATA ETL FORM: All attachments:', allRelevantAttachments);

    // Build parameters array with file information
    const filesParameters = formData.selectedFiles
      .map((fileId) => {
        const attachment = allRelevantAttachments.find((att) => att.id.toString() === fileId);

        if (!attachment) {
          console.warn(`🔍 DATA ETL FORM: Attachment not found for ID ${fileId}`);
          return null;
        }

        return {
          id: parseInt(fileId),
          file_name: attachment.file_name,
          created: attachment.created_at || new Date().toISOString(),
          parent_assignment: attachment.parent_id || parseInt(projectId),
        };
      })
      .filter((f) => f !== null);

    console.log('🔍 DATA ETL FORM: Files parameters:', filesParameters);

    const payload = {
      assignment_type: 'assignment_data_etl',
      title: 'Data ETL Assignment', // Default title
      parameters: JSON.stringify({ files: filesParameters }),
    };

    console.log('🔍 DATA ETL FORM: Final payload:', payload);
    onSubmit(payload);
  };

  const isSubmitDisabled = formData.selectedFiles.length === 0;

  // Truncate filename helper
  const truncateFilename = (filename: string, maxLength: number = 50) => {
    if (filename.length <= maxLength) return filename;
    return filename.substring(0, maxLength) + '...';
  };

  return (
    <form onSubmit={handleSubmit}>
      <CardContent className='create-assignment-modal__form'>
        {/* Files Selection (Multiple) */}
        <div>
          <Label className='create-assignment-modal__label' required>
            Select Files
          </Label>
          <div className='create-assignment-modal__checklist create-assignment-modal__checklist--large'>
            {allRelevantAttachments.length > 0 ? (
              allRelevantAttachments.map((attachment) => {
                const id = attachment.id.toString();
                const isChecked = formData.selectedFiles.includes(id);

                return (
                  <CheckListItem
                    key={attachment.id}
                    checked={isChecked}
                    onCheckedChange={(checked) => {
                      const currentValues = formData.selectedFiles || [];
                      const newValues = checked
                        ? [...currentValues, id]
                        : currentValues.filter((v) => v !== id);
                      handleInputChange('selectedFiles', newValues);
                    }}
                    startIcon={
                      <FileFormatIcon
                        fileName={attachment.file_name}
                        mimeType={attachment.content_type}
                        size='small'
                        // showIcon={true}
                      />
                    }
                    primary={truncateFilename(attachment.file_name)}
                    secondary={
                      <FileAttachmentMetaSecondary
                        id={attachment.id}
                        bytes={attachment.size}
                        createdAt={attachment.created_at}
                      />
                    }
                  />
                );
              })
            ) : (
              <Callout color='secondary' size='small'>
                No files available.
              </Callout>
            )}
          </div>
          <Hint className='create-assignment-modal__hint'>
            {formData.selectedFiles.length} file(s) selected
          </Hint>
        </div>
      </CardContent>

      {/* Action Buttons */}
      <CardFooter className='create-assignment-modal__actions'>
        <Button type='button' variant='outlined' onClick={onCancel}>
          Cancel
        </Button>
        <Button type='submit' variant='contained' color='primary' disabled={isSubmitDisabled}>
          Create Data ETL Assignment
        </Button>
      </CardFooter>
    </form>
  );
};
