'use client';

import React, { useEffect, useState } from 'react';
import { CheckListItem } from '@/components/Features/CreateAssignmentModal/_components/CheckListItem';
import { CreateAssignmentLanguageSelect } from '@/components/Features/CreateAssignmentModal/_components/CreateAssignmentLanguageSelect';
import { renderAssignmentSelectItem } from '@/components/Features/CreateAssignmentModal/_components/renderAssignmentSelectItem';
import { renderAssignmentMetaSecondary } from '@/components/Features/CreateAssignmentModal/_components/renderAssignmentMetaSecondary';
import { Button, Callout, CardContent, CardFooter, Hint, Label, Select } from '@/components/ui';

interface Assignment {
  id: number;
  title: string;
  created_at: string;
  updated_at: string;
  assignment_type: string | { value: string; name: string };
  target_locale?: string | { code: string; name: string };
  source_locale?: string | { code: string; name: string };
  inbound_resid?: number;
  linked_ticketid?: number;
  inbound_file?: { id: number; file_name: string };
}

interface ReconciliationFormProps {
  assignments: Assignment[];
  loadingAssignments: boolean;
  localeOptions: Array<{ value: string; label: string }>;
  nLocalesLoading: boolean;
  projectTargetLanguages?: string[];
  value?: {
    parsingAssignmentId?: string;
    targetLocale?: string;
    selectedTranslations?: string[];
  };
  onChange?: (data: {
    parsingAssignmentId: string;
    targetLocale: string;
    selectedTranslations: string[];
  }) => void;
  onSubmit: (data: Record<string, unknown>) => void;
  onCancel: () => void;
}

export const ReconciliationForm: React.FC<ReconciliationFormProps> = ({
  assignments,
  loadingAssignments,
  projectTargetLanguages = [],
  value,
  onChange,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    parsingAssignmentId: value?.parsingAssignmentId || '',
    targetLocale: value?.targetLocale || '',
    selectedTranslations: (value?.selectedTranslations as string[]) || [],
  });

  // Sync with external value changes
  useEffect(() => {
    if (value) {
      setFormData((prev) => {
        const newData = {
          parsingAssignmentId: (value.parsingAssignmentId as string) || '',
          targetLocale: (value.targetLocale as string) || '',
          selectedTranslations: (value.selectedTranslations as string[]) || [],
        };
        // Only update if the values are actually different to avoid unnecessary re-renders
        if (
          prev.parsingAssignmentId !== newData.parsingAssignmentId ||
          prev.targetLocale !== newData.targetLocale ||
          JSON.stringify(prev.selectedTranslations) !== JSON.stringify(newData.selectedTranslations)
        ) {
          console.log('🔄 ReconciliationForm: Syncing with external value:', newData);
          return newData;
        }
        return prev;
      });
    }
  }, [value]);

  const handleInputChange = (field: string, value: string | boolean | string[]) => {
    const newFormData = { ...formData, [field]: value };

    // Clear selected translations when parsing assignment or target locale changes
    if (field === 'parsingAssignmentId' || field === 'targetLocale') {
      newFormData.selectedTranslations = [];
    }

    setFormData(newFormData);

    // Notify parent component of changes
    if (onChange) {
      onChange(newFormData);
    }
  };

  // Get parsing assignments (document_parsing type only)
  const getParsingAssignments = () => {
    return assignments.filter((assignment) => {
      const assignmentTypeValue =
        typeof assignment.assignment_type === 'string'
          ? assignment.assignment_type
          : assignment.assignment_type?.value;
      return assignmentTypeValue === 'assignment_document_parsing';
    });
  };

  // Get translation assignments linked to selected parsing assignment with selected target locale
  const getFilteredTranslationAssignments = () => {
    if (!formData.parsingAssignmentId || !formData.targetLocale) {
      return [];
    }

    const parsingId = parseInt(formData.parsingAssignmentId);

    return assignments.filter((assignment) => {
      const assignmentTypeValue =
        typeof assignment.assignment_type === 'string'
          ? assignment.assignment_type
          : assignment.assignment_type?.value;

      // Must be translation type
      if (assignmentTypeValue !== 'assignment_translation') {
        return false;
      }

      // Must be linked to the selected parsing assignment
      if (assignment.linked_ticketid !== parsingId) {
        return false;
      }

      // Must have the selected target locale
      const targetLocale =
        typeof assignment.target_locale === 'object'
          ? assignment.target_locale?.code
          : assignment.target_locale;

      return targetLocale === formData.targetLocale;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const parsingAssignment = assignments.find(
      (a) => a.id === parseInt(formData.parsingAssignmentId),
    );

    console.log('🔍 RECONCILIATION FORM: Selected parsing assignment:', {
      parsingAssignmentId: formData.parsingAssignmentId,
      parsingAssignment,
      source_locale: parsingAssignment?.source_locale,
      inbound_resid: parsingAssignment?.inbound_resid,
      inbound_file: parsingAssignment?.inbound_file,
    });

    // Extract file_id from parsing assignment
    let fileId = null;
    if (parsingAssignment?.inbound_resid) {
      fileId = parseInt(parsingAssignment.inbound_resid.toString());
    } else if (parsingAssignment?.inbound_file) {
      fileId = parsingAssignment.inbound_file.id;
    }

    // Extract source locale from parsing assignment
    let sourceLocale = null;
    if (parsingAssignment?.source_locale) {
      const srcLocale = parsingAssignment.source_locale;
      sourceLocale = typeof srcLocale === 'object' ? srcLocale.code || srcLocale.name : srcLocale;
    }

    console.log('🔍 RECONCILIATION FORM: Extracted from parsing:', {
      fileId,
      sourceLocale,
      targetLocale: formData.targetLocale,
    });

    // Build linked_tickets array with selected translations (secondary connections)
    const linkedTickets = formData.selectedTranslations.map((translationId) => ({
      id: translationId,
      type: 'existing',
      connection: 'secondary',
    }));

    // Add the parsing assignment as primary connection
    const allLinkedTickets = [
      {
        id: formData.parsingAssignmentId,
        type: 'existing',
        connection: 'primary',
      },
      ...linkedTickets,
    ];

    const payload = {
      assignment_type: 'assignment_translation_reconciliation',
      title: 'Reconciliation Assignment', // Default title
      source_locale: sourceLocale,
      target_locale: formData.targetLocale,
      file_id: fileId,
      linked_tickets: allLinkedTickets,
    };

    console.log('🔍 RECONCILIATION FORM: Final payload:', payload);
    onSubmit(payload);
  };

  const parsingOptions = getParsingAssignments().map((assignment) => ({
    value: assignment.id.toString(),
    label:
      assignment.title.length > 50 ? assignment.title.substring(0, 50) + '...' : assignment.title,
    secondary: renderAssignmentMetaSecondary({
      id: assignment.id,
      createdAt: assignment.created_at,
      updatedAt: assignment.updated_at,
    }),
    secondaryText: `ID: ${assignment.id} | Created: ${assignment.created_at} | Updated: ${assignment.updated_at}`,
  }));

  const filteredTranslations = getFilteredTranslationAssignments();

  const isSubmitDisabled =
    !formData.parsingAssignmentId ||
    !formData.targetLocale ||
    formData.selectedTranslations.length === 0;

  return (
    <form onSubmit={handleSubmit}>
      <CardContent className='create-assignment-modal__form'>
        {/* Parsing Assignment Selection */}
        <div>
          <Select
            label='Parsing Assignment'
            required
            size='medium'
            value={formData.parsingAssignmentId || 'none'}
            onValueChange={(value: string) =>
              handleInputChange('parsingAssignmentId', value === 'none' ? '' : value)
            }
            renderItem={renderAssignmentSelectItem}
            options={
              loadingAssignments
                ? [{ value: 'loading', label: 'Loading assignments...', disabled: true }]
                : [{ value: 'none', label: 'Select a parsing assignment' }, ...parsingOptions]
            }
            disabled={loadingAssignments}
            className='fixed-width-dropdown'
          />
        </div>

        {/* Target Locale Selection */}
        <div>
          <CreateAssignmentLanguageSelect
            label='Target Locale'
            required
            value={formData.targetLocale || 'none'}
            onValueChange={(value: string) =>
              handleInputChange('targetLocale', value === 'none' ? '' : value)
            }
            projectTargetLanguages={projectTargetLanguages}
            disabled={!formData.parsingAssignmentId}
            className='fixed-width-dropdown'
          />
        </div>

        {/* Translation Assignments Selection (Multiple) */}
        {formData.parsingAssignmentId && formData.targetLocale && (
          <div>
            <Label className='create-assignment-modal__label' required>
              Translation Assignments
            </Label>
            <div className='create-assignment-modal__checklist'>
              {filteredTranslations.length > 0 ? (
                filteredTranslations.map((assignment) => {
                  const id = assignment.id.toString();
                  const isChecked = formData.selectedTranslations.includes(id);
                  return (
                    <CheckListItem
                      key={assignment.id}
                      checked={isChecked}
                      onCheckedChange={(checked) => {
                        const current = formData.selectedTranslations || [];
                        const next = checked ? [...current, id] : current.filter((v) => v !== id);
                        handleInputChange('selectedTranslations', next);
                      }}
                      primary={assignment.title}
                      secondary={`ID: ${assignment.id} | Created: ${new Date(assignment.created_at).toLocaleDateString()}`}
                    />
                  );
                })
              ) : (
                <Callout color='default' size='small' variant='surface'>
                  No translation assignments found for this parsing assignment and target locale.
                </Callout>
              )}
            </div>
            <Hint className='create-assignment-modal__hint'>
              {formData.selectedTranslations.length} translation(s) selected
            </Hint>
          </div>
        )}

        {/* Info Note */}
        <Callout size='small' variant='surface' className='create-assignment-modal__callout'>
          Source locale will be automatically set from the parsing assignment. Select all
          translation assignments that need to be reconciled.
        </Callout>
      </CardContent>

      {/* Action Buttons */}
      <CardFooter className='create-assignment-modal__actions'>
        <Button type='button' variant='outlined' onClick={onCancel}>
          Cancel
        </Button>
        <Button type='submit' variant='contained' color='primary' disabled={isSubmitDisabled}>
          Create Reconciliation Assignment
        </Button>
      </CardFooter>
    </form>
  );
};
