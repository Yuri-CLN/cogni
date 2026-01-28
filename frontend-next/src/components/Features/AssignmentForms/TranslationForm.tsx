'use client';

import React, { useEffect, useState } from 'react';
import { renderAssignmentSelectItem } from '@/components/Features/CreateAssignmentModal/_components/renderAssignmentSelectItem';
import { CreateAssignmentLanguageSelect } from '@/components/Features/CreateAssignmentModal/_components/CreateAssignmentLanguageSelect';
import { renderAssignmentMetaSecondary } from '@/components/Features/CreateAssignmentModal/_components/renderAssignmentMetaSecondary';
import { Button, CardContent, CardFooter, Select } from '@/components/ui';

type Locale = {
  code: string;
  name: string;
};

interface Assignment {
  id: number;
  title: string;
  created_at: string;
  updated_at: string;
  inbound_resid?: number;
  source_locale?: string | Locale | null;
  target_locale?: string | Locale | null;
  inbound_file?: { id: number; file_name: string };
}

interface Assignment {
  id: number;
  title: string;
  created_at: string;
  updated_at: string;
  inbound_resid?: number;
}

interface TranslationFormProps {
  assignments: Assignment[];
  localeOptions: Array<{
    value: string;
    label: string;
  }>;
  loadingAssignments: boolean;
  nLocalesLoading: boolean;
  projectTargetLanguages?: string[];
  onSubmit: (data: Record<string, unknown>) => void;
  onCancel: () => void;
  value?: {
    sourceAssignmentId?: string;
    targetLocale?: string;
  };
  onChange?: (data: { sourceAssignmentId: string; targetLocale: string }) => void;
}

export const TranslationForm: React.FC<TranslationFormProps> = ({
  assignments,
  loadingAssignments,
  projectTargetLanguages = [],
  onSubmit,
  onCancel,
  value,
  onChange,
}) => {
  const [formData, setFormData] = useState({
    sourceAssignmentId: value?.sourceAssignmentId || '',
    targetLocale: value?.targetLocale || '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Sync with external value changes
  useEffect(() => {
    if (value) {
      setFormData((prev) => {
        const newData = {
          sourceAssignmentId: value.sourceAssignmentId || '',
          targetLocale: value.targetLocale || '',
        };
        // Only update if the values are actually different to avoid unnecessary re-renders
        if (
          prev.sourceAssignmentId !== newData.sourceAssignmentId ||
          prev.targetLocale !== newData.targetLocale
        ) {
          return newData;
        }
        return prev;
      });
    }
  }, [value, value?.sourceAssignmentId, value?.targetLocale]);

  const handleInputChange = (field: string, value: string | boolean | string[]) => {
    const updatedFormData = { ...formData, [field]: value };
    setFormData(updatedFormData);

    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }

    // Notify parent component of changes
    if (onChange) {
      onChange({
        sourceAssignmentId: updatedFormData.sourceAssignmentId,
        targetLocale: updatedFormData.targetLocale,
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.sourceAssignmentId) {
      newErrors.sourceAssignmentId = 'Source assignment is required';
    }
    if (!formData.targetLocale) {
      newErrors.targetLocale = 'Target locale is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const srcAssignment = assignments.find((a) => a.id === parseInt(formData.sourceAssignmentId));

    // Debug: Log the source assignment to see what fields are available
    console.log('🔍 TRANSLATION FORM: Source assignment:', {
      sourceAssignmentId: formData.sourceAssignmentId,
      srcAssignment,
      inbound_resid: srcAssignment?.inbound_resid,
      inbound_residType: typeof srcAssignment?.inbound_resid,
      inbound_file: srcAssignment?.inbound_file,
      allSrcAssignmentFields: srcAssignment ? Object.keys(srcAssignment) : [],
      allAssignments: assignments,
    });

    // Try to get file_id from inbound_resid or inbound_file
    let fileId = null;
    if (srcAssignment?.inbound_resid) {
      fileId = parseInt(srcAssignment.inbound_resid.toString());
    } else if (srcAssignment?.inbound_file) {
      // If inbound_file is an object with an id field
      fileId = srcAssignment.inbound_file.id;
    }

    console.log('🔍 TRANSLATION FORM: Extracted file_id:', fileId);

    const payload = {
      assignment_type: 'assignment_translation',
      title: 'Translation Assignment', // Default title
      linked_tickets: [
        { id: formData.sourceAssignmentId, type: 'existing', connection: 'primary' },
      ],
      target_locale: formData.targetLocale,
      file_id: fileId,
    };

    console.log('🔍 TRANSLATION FORM: Payload:', payload);
    onSubmit(payload);
  };

  const isSubmitDisabled = !formData.sourceAssignmentId || !formData.targetLocale;

  return (
    <form onSubmit={handleSubmit}>
      <CardContent className='create-assignment-modal__form'>
        {/* Assignment Selection */}
        <div>
          <Select
            label='Source Assignment'
            required
            size='medium'
            value={formData.sourceAssignmentId || 'none'}
            onValueChange={(value: string) =>
              handleInputChange('sourceAssignmentId', value === 'none' ? '' : value)
            }
            renderItem={renderAssignmentSelectItem}
            options={
              loadingAssignments
                ? [{ value: 'loading', label: 'Loading assignments...', disabled: true }]
                : [
                    { value: 'none', label: 'Select a parsing/ETL assignment' },
                    ...assignments.map((assignment) => ({
                      value: assignment.id.toString(),
                      label: assignment.title,
                      secondary: renderAssignmentMetaSecondary({
                        id: assignment.id,
                        createdAt: assignment.created_at,
                        updatedAt: assignment.updated_at,
                      }),
                      secondaryText: `ID: ${assignment.id} | Created: ${assignment.created_at} | Updated: ${assignment.updated_at}`,
                    })),
                  ]
            }
            disabled={loadingAssignments}
            className='fixed-width-dropdown'
            error={!!errors.sourceAssignmentId}
            errorMessage={errors.sourceAssignmentId}
          />
        </div>

        {/* Target Locale */}
        <div>
          <CreateAssignmentLanguageSelect
            label='Target Locale'
            required
            value={formData.targetLocale}
            onValueChange={(value: string) => handleInputChange('targetLocale', value)}
            placeholder='Select target locale'
            projectTargetLanguages={projectTargetLanguages}
            className='fixed-width-dropdown'
          />
        </div>
      </CardContent>

      {/* Action Buttons */}
      <CardFooter className='create-assignment-modal__actions'>
        <Button type='button' variant='outlined' onClick={onCancel}>
          Cancel
        </Button>
        <Button type='submit' variant='contained' color='primary' disabled={isSubmitDisabled}>
          Create Translation Assignment
        </Button>
      </CardFooter>
    </form>
  );
};
