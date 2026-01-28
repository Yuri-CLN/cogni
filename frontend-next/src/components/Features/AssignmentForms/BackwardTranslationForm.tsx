'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { renderAssignmentSelectItem } from '@/components/Features/CreateAssignmentModal/_components/renderAssignmentSelectItem';
import { renderAssignmentMetaSecondary } from '@/components/Features/CreateAssignmentModal/_components/renderAssignmentMetaSecondary';
import { Button, CardContent, CardFooter, Select } from '@/components/ui';

interface Assignment {
  id: number;
  title: string;
  created_at: string;
  updated_at: string;
  assignment_type?: string | { value: string; name: string };
  source_locale?: string | { code: string; name: string };
  target_locale?: string | { code: string; name: string };
  linked_ticketid?: number;
  inbound_resid?: number;
  inbound_file?: { id: number; file_name: string };
}

interface BackwardTranslationFormProps {
  assignments: Assignment[];
  loadingAssignments: boolean;
  value?: {
    backwardResolutionId?: string;
  };
  onChange?: (data: { backwardResolutionId: string }) => void;
  onSubmit: (data: Record<string, unknown>) => void;
  onCancel: () => void;
}

export const BackwardTranslationForm: React.FC<BackwardTranslationFormProps> = ({
  assignments,
  loadingAssignments,
  value,
  onChange,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    backwardResolutionId: value?.backwardResolutionId || '',
  });

  // Sync with external value changes
  useEffect(() => {
    if (value) {
      setFormData((prev) => {
        const newData = {
          backwardResolutionId: value.backwardResolutionId || '',
        };
        // Only update if the values are actually different to avoid unnecessary re-renders
        if (prev.backwardResolutionId !== newData.backwardResolutionId) {
          console.log('🔄 BackwardTranslationForm: Syncing with external value:', newData);
          return newData;
        }
        return prev;
      });
    }
  }, [value]);

  const handleInputChange = (field: string, val: string | boolean | string[]) => {
    const newFormData = { ...formData, [field]: val };
    setFormData(newFormData);

    if (onChange) {
      onChange(newFormData);
    }
  };

  // Get backward resolution assignments
  const backwardResolutionAssignments = useMemo(() => {
    return assignments.filter((a) => {
      const assignmentTypeValue =
        typeof a.assignment_type === 'string' ? a.assignment_type : a.assignment_type?.value;
      return assignmentTypeValue === 'assignment_backward_resolution';
    });
  }, [assignments]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const selectedBackwardResolution = backwardResolutionAssignments.find(
      (a) => a.id === parseInt(formData.backwardResolutionId),
    );

    console.log(
      '🔍 BACKWARD TRANSLATION FORM: Selected backward resolution:',
      selectedBackwardResolution,
    );

    // For backward translation: invert locales from backward resolution
    // source_locale gets resolution's target_locale, target_locale gets resolution's source_locale
    let sourceLocale = null;
    if (selectedBackwardResolution?.target_locale) {
      const tgtLocale = selectedBackwardResolution.target_locale;
      sourceLocale = typeof tgtLocale === 'object' ? tgtLocale.code || tgtLocale.name : tgtLocale;
    }

    let targetLocale = null;
    if (selectedBackwardResolution?.source_locale) {
      const srcLocale = selectedBackwardResolution.source_locale;
      targetLocale = typeof srcLocale === 'object' ? srcLocale.code || srcLocale.name : srcLocale;
    }

    // Get file_id from backward resolution
    let fileId = null;
    if (selectedBackwardResolution?.inbound_resid) {
      fileId = parseInt(selectedBackwardResolution.inbound_resid.toString());
    } else if (selectedBackwardResolution?.inbound_file) {
      fileId = selectedBackwardResolution.inbound_file.id;
    }

    console.log('🔍 BACKWARD TRANSLATION FORM: Extracted data:', {
      sourceLocale,
      targetLocale,
      fileId,
    });

    const payload = {
      assignment_type: 'assignment_backward_translation',
      title: 'Backward Translation Assignment',
      source_locale: sourceLocale,
      target_locale: targetLocale,
      file_id: fileId,
      linked_tickets: [
        {
          id: formData.backwardResolutionId,
          type: 'existing',
          connection: 'primary',
        },
      ],
    };

    console.log('🔍 BACKWARD TRANSLATION FORM: Final payload:', payload);
    onSubmit(payload);
  };

  const isSubmitDisabled = !formData.backwardResolutionId;

  const truncateTitle = (title: string, maxLength: number = 50) => {
    if (title.length <= maxLength) return title;
    return title.substring(0, maxLength) + '...';
  };

  return (
    <form onSubmit={handleSubmit}>
      <CardContent className='create-assignment-modal__form'>
        {/* Backward Resolution Assignment Selection */}
        <div>
          <Select
            label='Backward Resolution Assignment'
            required
            size='medium'
            value={formData.backwardResolutionId || 'none'}
            onValueChange={(value: string) =>
              handleInputChange('backwardResolutionId', value === 'none' ? '' : value)
            }
            renderItem={renderAssignmentSelectItem}
            options={[
              { value: 'none', label: 'Select a backward resolution assignment' },
              ...backwardResolutionAssignments.map((assignment) => ({
                value: assignment.id.toString(),
                label: truncateTitle(assignment.title),
                secondary: renderAssignmentMetaSecondary({
                  id: assignment.id,
                  createdAt: assignment.created_at,
                  updatedAt: assignment.updated_at,
                }),
                secondaryText: `ID: ${assignment.id} | Created: ${assignment.created_at} | Updated: ${assignment.updated_at}`,
              })),
            ]}
            disabled={loadingAssignments}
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
          Create Backward Translation Assignment
        </Button>
      </CardFooter>
    </form>
  );
};
