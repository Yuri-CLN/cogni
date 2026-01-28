'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Callout,
  CardContent,
  CardFooter,
  type FileOption,
  FileSelect,
  Flex,
  LanguageSelect,
  type SelectOption,
} from '@/components/ui';
import { PRESET_LOCALES } from '@/config/common';
import type { CommentAttachment } from '@/types/AppData';

interface DocumentParsingFormProps {
  fileOptions: SelectOption[];
  loadingFiles: boolean;
  projectTargetLanguages?: string[];
  projectFilesToTranslate?: Array<{ id: number; file_name: string; source_language?: string }>;
  allRelevantAttachments?: CommentAttachment[];
  value?: {
    inputFileReference: string;
    sourceLocale: string;
  };
  onChange?: (data: { inputFileReference: string; sourceLocale: string }) => void;
  onSubmit: (data: Record<string, unknown>) => void;
  onCancel: () => void;
}

export const DocumentParsingForm: React.FC<DocumentParsingFormProps> = ({
  fileOptions,
  loadingFiles,
  projectTargetLanguages = [],
  projectFilesToTranslate = [],
  allRelevantAttachments = [],
  value,
  onChange,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    inputFileReference: value?.inputFileReference || '',
    sourceLocale: value?.sourceLocale || '',
  });

  console.log('DocumentParsingForm fileOptions', fileOptions);
  console.log('DocumentParsingForm projectFilesToTranslate', projectFilesToTranslate);

  // Sync with external value changes
  useEffect(() => {
    if (value) {
      setFormData((prev) => {
        const newData = {
          inputFileReference: value.inputFileReference || '',
          sourceLocale: value.sourceLocale || '',
        };
        // Only update if the values are actually different to avoid unnecessary re-renders
        if (
          prev.inputFileReference !== newData.inputFileReference ||
          prev.sourceLocale !== newData.sourceLocale
        ) {
          return newData;
        }
        return prev;
      });
    }
  }, [value, value?.inputFileReference, value?.sourceLocale]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Auto-set source locale from project files_to_translate when file is selected
  useEffect(() => {
    console.log('🔄 useEffect triggered - file changed:', {
      inputFileReference: formData.inputFileReference,
      projectFilesToTranslate: projectFilesToTranslate.length,
      allRelevantAttachments: allRelevantAttachments.length,
      currentSourceLocale: formData.sourceLocale,
    });

    if (formData.inputFileReference) {
      // Extract attachment ID from value (format: "group_type_groupId_attachmentId" or just "attachmentId")
      const attachmentIdStr = formData.inputFileReference.includes('_')
        ? formData.inputFileReference.split('_').pop() || formData.inputFileReference
        : formData.inputFileReference;

      const attachmentId = parseInt(attachmentIdStr);
      if (isNaN(attachmentId)) {
        console.log('❌ Invalid attachment ID:', attachmentIdStr);
        return;
      }

      console.log('🔍 Looking for attachment ID:', attachmentId);

      // First, try to find in projectFilesToTranslate (files from project parameters)
      let selectedFile = projectFilesToTranslate.find((file) => file.id === attachmentId);

      // If not found in projectFilesToTranslate, try to find in allRelevantAttachments
      // and check if it exists in projectFilesToTranslate by matching file_name
      if (!selectedFile && allRelevantAttachments.length > 0) {
        const attachment = allRelevantAttachments.find((att) => att.id === attachmentId);
        if (attachment) {
          console.log('🔍 Found attachment in conversations:', attachment);
          // Try to find matching file in projectFilesToTranslate by file_name
          selectedFile = projectFilesToTranslate.find(
            (file) => file.file_name === attachment.file_name,
          );
          if (selectedFile) {
            console.log('✅ Found matching file in projectFilesToTranslate by name:', selectedFile);
          }
        }
      }

      console.log('🔍 Selected file found:', selectedFile);

      if (selectedFile?.source_language) {
        // LanguageSelect works with locale codes (e.g., "en-US"), so use source_language directly
        // source_language should already be a locale code
        const sourceLanguageCode = selectedFile.source_language;

        console.log('🎯 Source language code:', sourceLanguageCode);

        if (formData.sourceLocale !== sourceLanguageCode) {
          console.log('✅ Auto-setting source locale from project file:', {
            fileId: formData.inputFileReference,
            fileName: selectedFile.file_name,
            sourceLanguage: sourceLanguageCode,
          });
          const newFormData = { ...formData, sourceLocale: sourceLanguageCode };
          setFormData(newFormData);

          // Also update the parent component
          if (onChange) {
            onChange({
              inputFileReference: newFormData.inputFileReference,
              sourceLocale: newFormData.sourceLocale,
            });
          }
        }
      } else {
        // File doesn't have source_language, clear the source locale if it was auto-set
        console.log('❌ File has no source_language, user needs to select manually');
        // Don't clear source locale if user already selected one manually
        // Only clear if it was previously auto-set from a different file
      }
    } else if (!formData.inputFileReference) {
      // No file selected, clear source locale
      console.log('❌ No file selected, clearing source locale');
      if (formData.sourceLocale) {
        const newFormData = { ...formData, sourceLocale: '' };
        setFormData(newFormData);

        // Also update the parent component
        if (onChange) {
          onChange({
            inputFileReference: newFormData.inputFileReference,
            sourceLocale: newFormData.sourceLocale,
          });
        }
      }
    }
  }, [
    formData.inputFileReference,
    projectFilesToTranslate,
    allRelevantAttachments,
    onChange,
    formData,
  ]);

  // Check if source locale should be disabled (when file has predefined source language)
  const isSourceLocaleDisabled = React.useMemo(() => {
    if (!formData.inputFileReference || projectFilesToTranslate.length === 0) {
      return false;
    }

    // Extract attachment ID from value (format: "group_type_groupId_attachmentId" or just "attachmentId")
    const attachmentIdStr = formData.inputFileReference.includes('_')
      ? formData.inputFileReference.split('_').pop() || formData.inputFileReference
      : formData.inputFileReference;

    const selectedFile = projectFilesToTranslate.find(
      (file) => file.id.toString() === attachmentIdStr,
    );

    return !!selectedFile?.source_language;
  }, [formData.inputFileReference, projectFilesToTranslate]);

  const handleInputChange = (field: string, value: string | boolean | string[]) => {
    const newFormData = { ...formData, [field]: value };
    setFormData(newFormData);

    // Call onChange callback if provided
    if (onChange) {
      onChange({
        inputFileReference: newFormData.inputFileReference,
        sourceLocale: newFormData.sourceLocale,
      });
    }

    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.inputFileReference) {
      newErrors.inputFileReference = 'Input file is required';
    }

    if (!formData.sourceLocale) {
      newErrors.sourceLocale = 'Source locale is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Extract attachment ID from value (format: "group_type_groupId_attachmentId" or just "attachmentId")
  const extractAttachmentId = (value: string): number | null => {
    if (!value) return null;
    // If value contains underscores, extract the last part (attachment ID)
    const parts = value.split('_');
    if (parts.length >= 3) {
      // Format: "group_type_groupId_attachmentId"
      const attachmentId = parseInt(parts[parts.length - 1]);
      return isNaN(attachmentId) ? null : attachmentId;
    }
    // Otherwise, treat as direct attachment ID
    const attachmentId = parseInt(value);
    return isNaN(attachmentId) ? null : attachmentId;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      assignment_type: 'assignment_document_parsing',
      title: 'Document Parsing Assignment', // Default title
      source_locale: formData.sourceLocale,
      target_languages: projectTargetLanguages,
      order: 0,
      file_id: extractAttachmentId(formData.inputFileReference),
    };

    onSubmit(payload);
  };

  // Convert SelectOption[] to FileOption[] for FileSelect
  // Reconstruct group headers and files from original fileOptions
  const filesWithGroups = useMemo<FileOption[]>(() => {
    const result: FileOption[] = [];
    const processedIds = new Set<string>();
    let currentGroupLabel: string | undefined;
    let currentGroupId: string | undefined;
    let currentGroupType: 'project' | 'assignment' | undefined;

    fileOptions.forEach((option) => {
      if (option.disabled) {
        // This is a group header - store it for next files
        if (option.value.startsWith('group_')) {
          const valueParts = option.value.split('_');
          if (valueParts.length >= 3) {
            currentGroupType = valueParts[1] as 'project' | 'assignment';
            currentGroupId = valueParts.slice(2).join('_');
            currentGroupLabel = option.label;
          }
        }
        return;
      }

      // This is a file option
      const valueParts = option.value.split('_');
      let id: string | number;
      let groupId: string | undefined = currentGroupId;
      let groupType: 'project' | 'assignment' | undefined = currentGroupType;
      let groupLabel: string | undefined = currentGroupLabel;

      if (valueParts.length >= 3) {
        // Format: "type_groupId_attachmentId" (e.g., "project_123_456")
        groupType = valueParts[0] as 'project' | 'assignment';
        groupId = valueParts.slice(1, -1).join('_');
        id = valueParts[valueParts.length - 1];
      } else {
        // Format: just "attachmentId"
        id = option.value;
        // Clear group info for ungrouped files
        groupId = undefined;
        groupType = undefined;
        groupLabel = undefined;
      }

      const fileKey = String(id);
      if (!processedIds.has(fileKey)) {
        processedIds.add(fileKey);

        // Try to find attachment data from multiple sources
        const attachmentId = typeof id === 'string' ? parseInt(id) : id;

        // First, check if option has attachment data stored directly
        const optionAttachment = (option as SelectOption & { attachment?: CommentAttachment })
          ?.attachment;

        // Second, try to find in allRelevantAttachments
        const attachment =
          optionAttachment || allRelevantAttachments.find((att) => att.id === attachmentId);

        const size = typeof attachment?.size === 'number' ? attachment.size : undefined;
        const mimeType =
          typeof attachment?.content_type === 'string' ? attachment.content_type : undefined;

        result.push({
          id,
          fileName: option.label.trim(),
          size,
          mimeType,
          groupId,
          groupType,
          groupLabel,
        });
      }
    });

    return result;
  }, [fileOptions, allRelevantAttachments]);

  const isSubmitDisabled = !formData.inputFileReference || !formData.sourceLocale;

  return (
    <form onSubmit={handleSubmit}>
      <CardContent className='create-assignment-modal__form'>
        <Flex direction='column' gap='4'>
          {/* Input File Reference */}
          <FileSelect
            label='Input File'
            required
            size='medium'
            value={formData.inputFileReference}
            onValueChange={(value: string) => handleInputChange('inputFileReference', value)}
            files={filesWithGroups}
            error={!!errors.inputFileReference}
            errorMessage={errors.inputFileReference}
            disabled={loadingFiles}
            className='fixed-width-dropdown'
            groupBy={true}
            showGroupHeaders={true}
          />

          {/* Source Locale */}
          <div>
            <LanguageSelect
              label='Source Locale'
              required
              size='medium'
              variant='surface'
              value={formData.sourceLocale || ''}
              onValueChange={(value: string) => handleInputChange('sourceLocale', value)}
              error={!!errors.sourceLocale}
              errorMessage={errors.sourceLocale}
              disabled={isSourceLocaleDisabled}
              className='fixed-width-dropdown'
              filterByCodes={Object.keys(PRESET_LOCALES)}
              chipVariant='surface'
            />
            {isSourceLocaleDisabled && (
              <Callout mt='4' variant='surface'>
                Source locale automatically set from project file parameters
              </Callout>
            )}
          </div>
        </Flex>
      </CardContent>

      {/* Action Buttons */}
      <CardFooter className='create-assignment-modal__actions'>
        <Button type='button' variant='outlined' onClick={onCancel}>
          Cancel
        </Button>
        <Button type='submit' variant='contained' color='primary' disabled={isSubmitDisabled}>
          Create Parsing Assignment
        </Button>
      </CardFooter>
    </form>
  );
};
