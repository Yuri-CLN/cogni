'use client';

import React, { useEffect, useState } from 'react';
import { renderAssignmentSelectItem } from '@/components/Features/CreateAssignmentModal/_components/renderAssignmentSelectItem';
import { renderAssignmentMetaSecondary } from '@/components/Features/CreateAssignmentModal/_components/renderAssignmentMetaSecondary';
import { Button, Callout, CardContent, CardFooter, Select } from '@/components/ui';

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

interface ReviewFormProps {
  assignments: Assignment[];
  loadingAssignments: boolean;
  value?: {
    sourceAssignmentId?: string;
    targetLocale?: string;
  };
  onChange?: (data: { sourceAssignmentId: string; targetLocale: string }) => void;
  onSubmit: (data: Record<string, unknown>) => void;
  onCancel: () => void;
}

export const ReviewForm: React.FC<ReviewFormProps> = ({
  assignments,
  loadingAssignments,
  value,
  onChange,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    sourceAssignmentId: value?.sourceAssignmentId || '',
    targetLocale: value?.targetLocale || '',
  });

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
          console.log('🔄 ReviewForm: Syncing with external value:', newData);
          return newData;
        }
        return prev;
      });
    }
  }, [value]);

  const handleInputChange = (field: string, value: string | boolean | string[]) => {
    const newFormData = { ...formData, [field]: value };

    // Auto-set target locale from source assignment for review assignments
    if (field === 'sourceAssignmentId' && value) {
      const selectedAssignment = assignments.find((a) => a.id === parseInt(value as string));
      if (selectedAssignment?.target_locale) {
        // Extract code from locale if it's an object, otherwise use as string
        const localeValue =
          typeof selectedAssignment.target_locale === 'object'
            ? selectedAssignment.target_locale.code || selectedAssignment.target_locale.name
            : selectedAssignment.target_locale;
        newFormData.targetLocale = localeValue.toString();

        console.log('🔄 ReviewForm: Auto-set target locale:', {
          selectedAssignment: selectedAssignment.id,
          target_locale: selectedAssignment.target_locale,
          extractedValue: localeValue,
        });
      }
    }

    setFormData(newFormData);

    // Notify parent component of changes
    if (onChange) {
      onChange(newFormData);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const srcAssignment = assignments.find((a) => a.id === parseInt(formData.sourceAssignmentId));

    // Debug: Log the source assignment to see what fields are available
    console.log('🔍 REVIEW FORM: Source assignment:', {
      sourceAssignmentId: formData.sourceAssignmentId,
      srcAssignment,
      inbound_resid: srcAssignment?.inbound_resid,
      inbound_residType: typeof srcAssignment?.inbound_resid,
      inbound_file: srcAssignment?.inbound_file,
      source_locale: srcAssignment?.source_locale,
      target_locale: srcAssignment?.target_locale,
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

    console.log('🔍 REVIEW FORM: Extracted file_id:', fileId);

    const payload = {
      assignment_type: 'assignment_translation_review',
      title: 'Review Assignment', // Default title
      linked_tickets: [
        { id: formData.sourceAssignmentId, type: 'existing', connection: 'primary' },
      ],
      file_id: fileId,
    };

    console.log('🔍 REVIEW FORM: Payload:', payload);
    onSubmit(payload);
  };

  const isSubmitDisabled = !formData.sourceAssignmentId;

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
                    { value: 'none', label: 'Select a translation assignment' },
                    ...assignments.map((assignment) => {
                      // Truncate title if too long
                      const truncateTitle = (title: string, maxLength: number = 50) => {
                        if (title.length <= maxLength) return title;
                        return title.substring(0, maxLength) + '...';
                      };

                      return {
                        value: assignment.id.toString(),
                        label: truncateTitle(assignment.title),
                        secondary: renderAssignmentMetaSecondary({
                          id: assignment.id,
                          createdAt: assignment.created_at,
                          updatedAt: assignment.updated_at,
                        }),
                        secondaryText: `ID: ${assignment.id} | Created: ${assignment.created_at} | Updated: ${assignment.updated_at}`,
                      };
                    }),
                  ]
            }
            disabled={loadingAssignments}
            className='fixed-width-dropdown'
          />
        </div>

        {/* Note: Target Locale is auto-filled from source assignment for review assignments */}
        <Callout size='small' variant='surface' className='create-assignment-modal__callout'>
          Target locale will be automatically set from the selected source assignment.
        </Callout>
      </CardContent>

      {/* Action Buttons */}
      <CardFooter className='create-assignment-modal__actions'>
        <Button type='button' variant='outlined' onClick={onCancel}>
          Cancel
        </Button>
        <Button type='submit' variant='contained' color='primary' disabled={isSubmitDisabled}>
          Create Review Assignment
        </Button>
      </CardFooter>
    </form>
  );
};
